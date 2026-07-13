<?php
/* Calls Claude (Haiku by default) with the web-search tool to research one asset
   and return a structured verdict. Returns an assoc array, or null on failure. */
function hp_run_ai_analysis($symbol, $name, $cls, $cfg) {
  $key   = $cfg['claude_key'] ?? '';
  $model = $cfg['claude_model'] ?? 'claude-haiku-4-5';
  if ($key === '') return null;

  $kind = $cls === 'crypto' ? 'cryptocurrency' : 'US-listed stock';
  $prompt =
    "You are an analyst for a halal (Sharia-compliant) investing app. Research the $kind \"$name\" (ticker $symbol) using web search, then assess it as a potential investment.\n\n" .
    "Look for: the latest analyst forecast/rating (strong buy / buy / hold / sell), P/E ratio, cash flow health, whether assets exceed liabilities, whether it looks undervalued, the most recent news, and why the price recently moved up or down.\n\n" .
    "Also give a concrete trade setup: an expected holding term, a suggested stop-loss % below the current price, and a first price-target % above it — sized sensibly for this asset's volatility.\n\n" .
    "Also research this asset's Sharia (halal) compliance from the ACTUAL screening sources using web search — specifically Musaffa, Zoya and Yaqeen. For EACH source report its real ruling for this ticker as one of: \"halal\" (compliant), \"doubtful\" (non-compliant/questionable but not clearly haram), \"haram\" (clearly non-compliant), or \"unknown\" if that source does not cover this asset or you cannot find its ruling. Do NOT guess a source's ruling — use \"unknown\" when unsure. Then give an overall determination based on those sources and standard Sharia screening (core business + interest-bearing debt + non-permissible income): \"compliant\", \"doubtful\", or \"haram\".\n\n" .
    "Then respond with ONLY a single JSON object — no markdown, no code fences, no commentary before or after — with exactly these keys:\n" .
    '{"verdict":"buy|hold|avoid","score":0-100,"forecast":"strong buy|buy|hold|sell","pe":"short string","cashflow":"good|ok|weak","assetsVsLiabilities":"healthy|ok|weak","valuation":"undervalued|fair|overvalued","term":"short|long","horizonDays":number,"slPct":number,"t1Pct":number,"news":"one sentence","whyMoved":"one sentence","summary":"2-3 sentence plain-English take","compliance":{"musaffa":"halal|doubtful|haram|unknown","zoya":"halal|doubtful|haram|unknown","yaqeen":"halal|doubtful|haram|unknown","overall":"compliant|doubtful|haram","reason":"one short sentence"},"sources":["url","url"]}' . "\n\n" .
    "term: \"short\" if you expect to hold <= 3 weeks, else \"long\". horizonDays: expected holding period in days. slPct: stop-loss percent below current price (e.g. 6). t1Pct: first target percent above current price (e.g. 9).\n" .
    "This is analysis and forecasting, not financial or religious advice.";

  $body = [
    'model'      => $model,
    'max_tokens' => 1500,
    'messages'   => [['role' => 'user', 'content' => $prompt]],
    'tools'      => [['type' => 'web_search_20250305', 'name' => 'web_search', 'max_uses' => 5]],
  ];

  $ch = curl_init('https://api.anthropic.com/v1/messages');
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['x-api-key: ' . $key, 'anthropic-version: 2023-06-01', 'content-type: application/json'],
    CURLOPT_POSTFIELDS => json_encode($body),
    CURLOPT_TIMEOUT => 120,
  ]);
  $resp = curl_exec($ch);
  $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  if ($code < 200 || $code >= 300 || !$resp) return null;

  $data = json_decode($resp, true);
  $text = '';
  foreach (($data['content'] ?? []) as $blk) {
    if (($blk['type'] ?? '') === 'text') $text .= ($blk['text'] ?? '') . "\n";
  }
  if (!preg_match('/\{[\s\S]*\}/', $text, $m)) return null;
  $parsed = json_decode($m[0], true);
  if (!is_array($parsed)) return null;

  // normalize the numeric trade fields (may be missing or strings)
  $parsed['score']       = isset($parsed['score']) ? (int)$parsed['score'] : null;
  $parsed['horizonDays'] = isset($parsed['horizonDays']) ? (int)$parsed['horizonDays'] : null;
  $parsed['slPct']       = isset($parsed['slPct']) && is_numeric($parsed['slPct']) ? (float)$parsed['slPct'] : null;
  $parsed['t1Pct']       = isset($parsed['t1Pct']) && is_numeric($parsed['t1Pct']) ? (float)$parsed['t1Pct'] : null;
  $parsed['term']        = (isset($parsed['term']) && $parsed['term'] === 'long') ? 'long' : 'short';
  // normalize the per-source Sharia rulings researched from Musaffa / Zoya / Yaqeen
  $c = is_array($parsed['compliance'] ?? null) ? $parsed['compliance'] : [];
  $norm = fn($v) => in_array($v, ['halal', 'doubtful', 'haram'], true) ? $v : 'unknown';
  $parsed['compliance'] = [
    'musaffa' => $norm($c['musaffa'] ?? 'unknown'),
    'zoya'    => $norm($c['zoya'] ?? 'unknown'),
    'yaqeen'  => $norm($c['yaqeen'] ?? 'unknown'),
    'overall' => in_array($c['overall'] ?? '', ['compliant', 'doubtful', 'haram'], true) ? $c['overall'] : 'doubtful',
    'reason'  => isset($c['reason']) ? substr((string)$c['reason'], 0, 120) : '',
  ];
  $parsed['model'] = $model;
  $parsed['at']    = time() * 1000;
  return $parsed;
}

/* Write the Sharia rulings for one symbol into compliance_data.php.
   $comp = ['musaffa'=>halal|doubtful|haram|unknown, 'zoya'=>..., 'yaqeen'=>..., 'overall'=>compliant|doubtful|haram, 'reason'=>..]
   as researched from the actual sources (Musaffa / Zoya / Yaqeen) by the AI engine. */
function hp_store_compliance($dir, $symbol, $comp) {
  $sym = strtoupper(trim($symbol));
  if ($sym === '' || !is_array($comp)) return false;
  $ok = fn($v) => in_array($v, ['halal', 'doubtful', 'haram', 'unknown'], true) ? $v : 'unknown';
  $file = $dir . '/compliance_data.php';
  $data = is_file($file) ? (require $file) : [];
  if (!is_array($data)) $data = [];
  // store the per-source rulings (halal|doubtful|haram|unknown), exactly like the existing data
  $entry = [
    'musaffa' => $ok($comp['musaffa'] ?? 'unknown'),
    'zoya'    => $ok($comp['zoya'] ?? 'unknown'),
    'yaqeen'  => $ok($comp['yaqeen'] ?? 'unknown'),
  ];
  // 'overall' is only an OVERRIDE for doubtful/haram (matching the existing convention).
  // A compliant asset stores NO overall — the app derives "compliant" from the halal sources.
  $overall = $comp['overall'] ?? '';
  if ($overall === 'doubtful' || $overall === 'haram') $entry['overall'] = $overall;
  if (!empty($comp['reason'])) $entry['note'] = substr((string)$comp['reason'], 0, 120);
  $data[$sym] = $entry;
  $php = "<?php\n/* Sharia rulings — researched from Musaffa / Zoya / Yaqeen by the AI engine. */\nreturn " . var_export($data, true) . ";\n";
  return file_put_contents($file, $php) !== false;
}

/* Ask Claude to propose NEW investable assets (stocks + crypto) that are plausibly
   Sharia-suitable and NOT already in our catalog. Returns [ ['symbol','name','cls'], ... ]
   or [] on failure. $existing = array of symbols we already have (to avoid duplicates). */
function hp_discover_assets($existing, $count, $cfg, &$err = null) {
  $key   = $cfg['claude_key'] ?? '';
  $model = $cfg['claude_model'] ?? 'claude-haiku-4-5';
  if ($key === '') { $err = 'no claude_key in config.php'; return []; }
  $count = max(1, min(60, (int)$count));
  $have  = implode(', ', array_slice($existing, 0, 400));

  $prompt =
    "You curate the asset universe for a halal (Sharia-compliant) investing app. Propose $count NEW assets to add — a mix of well-known US-listed stocks and major cryptocurrencies — that are plausibly Sharia-suitable.\n\n" .
    "AVOID anything whose core business is clearly non-compliant: conventional banks, insurers and other interest-based finance, alcohol, tobacco, gambling, adult content, pork, and defense/weapons manufacturers. Prefer liquid, widely-traded names.\n\n" .
    "Do NOT include any of these symbols (we already have them): $have\n\n" .
    "Respond with ONLY a JSON array — no markdown, no commentary — of exactly $count objects, each: {\"symbol\":\"TICKER\",\"name\":\"Company or coin name\",\"cls\":\"stock|crypto\"}. Use the bare ticker (e.g. AAPL, BTC).";

  $body = [
    'model'      => $model,
    'max_tokens' => 2000,
    'messages'   => [['role' => 'user', 'content' => $prompt]],
  ];
  $ch = curl_init('https://api.anthropic.com/v1/messages');
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['x-api-key: ' . $key, 'anthropic-version: 2023-06-01', 'content-type: application/json'],
    CURLOPT_POSTFIELDS => json_encode($body),
    CURLOPT_TIMEOUT => 90,
  ]);
  $resp = curl_exec($ch);
  $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $curlErr = curl_error($ch);
  curl_close($ch);
  if (!$resp) { $err = 'network error contacting Anthropic' . ($curlErr ? ": $curlErr" : ''); return []; }
  if ($code < 200 || $code >= 300) {
    $j = json_decode($resp, true);
    $msg = $j['error']['message'] ?? substr($resp, 0, 300);
    $err = "Anthropic HTTP $code: $msg (model: $model)";
    return [];
  }

  $data = json_decode($resp, true);
  $text = '';
  foreach (($data['content'] ?? []) as $blk) if (($blk['type'] ?? '') === 'text') $text .= ($blk['text'] ?? '') . "\n";
  if (!preg_match('/\[[\s\S]*\]/', $text, $m)) { $err = 'no JSON array in Claude reply: ' . substr(trim($text), 0, 200); return []; }
  $arr = json_decode($m[0], true);
  if (!is_array($arr)) { $err = 'could not parse JSON array from Claude'; return []; }

  $seen = array_flip(array_map('strtoupper', $existing));
  $out = [];
  foreach ($arr as $it) {
    if (!is_array($it)) continue;
    $sym = strtoupper(trim($it['symbol'] ?? ''));
    if ($sym === '' || !preg_match('/^[A-Z0-9.\-]{1,16}$/', $sym) || isset($seen[$sym])) continue;
    $seen[$sym] = true;   // also de-dupe within the response
    $out[] = ['symbol' => $sym, 'name' => trim((string)($it['name'] ?? $sym)) ?: $sym, 'cls' => ($it['cls'] ?? '') === 'crypto' ? 'crypto' : 'stock'];
  }
  return $out;
}
