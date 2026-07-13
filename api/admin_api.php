<?php
/* Admin API — every action requires the X-Admin-Key header to match config admin_password. */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/settings_lib.php';
require_once __DIR__ . '/plans.php';
require_once __DIR__ . '/ai_engine.php';
$cfg = require __DIR__ . '/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, X-Admin-Key');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

$key = $_SERVER['HTTP_X_ADMIN_KEY'] ?? '';
if (!hash_equals((string)($cfg['admin_password'] ?? ''), (string)$key)) {
  http_response_code(403); echo json_encode(['error' => 'forbidden']); exit;
}

$pdo = db();
$action = $_GET['action'] ?? '';
$body = json_decode(file_get_contents('php://input'), true) ?: [];
function out($d) { echo json_encode($d); exit; }
function scalar($pdo, $sql) { try { return $pdo->query($sql)->fetchColumn(); } catch (Throwable $e) { return 0; } }

/* rough per-analysis cost for the AI engine (Haiku + web search), USD */
const HP_AI_COST = 0.02;

/* ---------------------------------------------------------------- OVERVIEW */
if ($action === 'stats') {
  $tiers = ['free' => 0, 'plan1' => 0, 'plan2' => 0, 'plan3' => 0];
  foreach ($pdo->query("SELECT tier, COUNT(*) c FROM subscriptions WHERE status='active' GROUP BY tier") as $r) $tiers[$r['tier']] = (int)$r['c'];
  $mrr = $tiers['plan1'] * 49.99 + $tiers['plan2'] * 69.99 + $tiers['plan3'] * 99.99;
  $aiPicks = (int)scalar($pdo, 'SELECT COUNT(*) FROM ai_analysis');
  out([
    'users'         => (int)scalar($pdo, 'SELECT COUNT(*) FROM users'),
    'banned'        => (int)scalar($pdo, 'SELECT COUNT(*) FROM users WHERE banned=1'),
    'activeSubs'    => $tiers['plan1'] + $tiers['plan2'] + $tiers['plan3'],
    'tiers'         => $tiers,
    'mrr'           => round($mrr, 2),
    'investments'   => (int)scalar($pdo, 'SELECT COUNT(*) FROM investments'),
    'invested'      => round((float)scalar($pdo, 'SELECT COALESCE(SUM(amount),0) FROM investments'), 2),
    'aiPicks'       => $aiPicks,
    'analysesToday' => (int)scalar($pdo, "SELECT COALESCE(SUM(used),0) FROM analysis_usage WHERE usage_day=CURDATE()"),
    'revenueAll'    => round((float)scalar($pdo, 'SELECT COALESCE(SUM(amount),0) FROM payments'), 2),
    'aiCostEst'     => round($aiPicks * HP_AI_COST, 2),
    'newUsers7d'    => (int)scalar($pdo, "SELECT COUNT(*) FROM users WHERE created_at >= (NOW() - INTERVAL 7 DAY)"),
  ]);
}

/* ---------------------------------------------------------------- USERS */
if ($action === 'users') {
  $rows = $pdo->query('SELECT u.uid, u.email, u.name, u.banned, UNIX_TIMESTAMP(u.created_at)*1000 created,
      p.funds, p.risk, p.onboarded, COALESCE(s.tier,"free") tier, COALESCE(s.status,"inactive") status,
      (SELECT COUNT(*) FROM investments i WHERE i.uid=u.uid) positions
    FROM users u LEFT JOIN profiles p ON p.uid=u.uid LEFT JOIN subscriptions s ON s.uid=u.uid
    ORDER BY u.created_at DESC')->fetchAll();
  foreach ($rows as &$r) { $r['banned'] = (int)$r['banned']; $r['positions'] = (int)$r['positions']; }
  out(['users' => $rows]);
}

if ($action === 'user_detail') {
  $uid = $body['uid'] ?? '';
  if ($uid === '') out(['error' => 'bad input']);
  $u = $pdo->prepare('SELECT u.uid,u.email,u.name,u.banned,u.admin_note,UNIX_TIMESTAMP(u.created_at)*1000 created,
      UNIX_TIMESTAMP(u.last_seen)*1000 lastSeen,
      p.funds,p.realized,p.risk,p.onboarded,p.currency, COALESCE(s.tier,"free") tier, COALESCE(s.status,"inactive") status,
      s.stripe_customer_id, s.stripe_subscription_id, s.current_period_end
    FROM users u LEFT JOIN profiles p ON p.uid=u.uid LEFT JOIN subscriptions s ON s.uid=u.uid WHERE u.uid=?');
  $u->execute([$uid]);
  $user = $u->fetch();
  if (!$user) out(['error' => 'not found']);
  $user['lastSeen'] = $user['lastSeen'] ? (int)$user['lastSeen'] : 0;
  $inv = $pdo->prepare('SELECT symbol,name,cls,term,amount,entry,sl,target,external FROM investments WHERE uid=? ORDER BY id DESC');
  $inv->execute([$uid]); $investments = $inv->fetchAll();
  $his = $pdo->prepare('SELECT symbol,name,pl,amount,sell_price,UNIX_TIMESTAMP(sold_at)*1000 date FROM history WHERE uid=? ORDER BY sold_at DESC LIMIT 40');
  $his->execute([$uid]); $history = $his->fetchAll();
  $pay = $pdo->prepare('SELECT plan,amount,UNIX_TIMESTAMP(created_at)*1000 at FROM payments WHERE uid=? ORDER BY created_at DESC');
  $pay->execute([$uid]); $payments = $pay->fetchAll();
  $usg = $pdo->prepare('SELECT usage_day,used FROM analysis_usage WHERE uid=?');
  $usg->execute([$uid]); $usage = $usg->fetch() ?: null;
  $wl = $pdo->prepare('SELECT symbol FROM watchlist WHERE uid=? ORDER BY id');
  $wl->execute([$uid]); $watchlist = array_map(fn($r) => $r['symbol'], $wl->fetchAll());
  $activity = [];
  try {
    $al = $pdo->prepare('SELECT UNIX_TIMESTAMP(ts)*1000 at, level, event, detail FROM app_log WHERE uid=? ORDER BY id DESC LIMIT 25');
    $al->execute([$uid]); $activity = $al->fetchAll();
  } catch (Throwable $e) {}

  // effective tier + today's allowance/usage
  $effTier = ($user['status'] === 'active') ? $user['tier'] : 'free';
  $usedToday = ($usage && $usage['usage_day'] === date('Y-m-d')) ? (int)$usage['used'] : 0;
  $invested = 0; foreach ($investments as $r) $invested += (float)$r['amount'];

  out([
    'user' => $user,
    'investments' => $investments,
    'history' => $history,
    'payments' => $payments,
    'watchlist' => $watchlist,
    'activity' => $activity,
    'usage' => $usage,
    'meta' => [
      'effTier'   => $effTier,
      'perDay'    => hp_allowance($effTier),
      'usedToday' => $usedToday,
      'invested'  => round($invested, 2),
      'positions' => count($investments),
    ],
  ]);
}

if ($action === 'set_funds') {
  $uid = $body['uid'] ?? ''; $funds = (float)($body['funds'] ?? 0);
  if ($uid === '') out(['error' => 'bad input']);
  $pdo->prepare('INSERT INTO profiles (uid,funds) VALUES (?,?) ON DUPLICATE KEY UPDATE funds=VALUES(funds)')->execute([$uid, $funds]);
  hp_log('admin_set_funds', "$funds", $uid, 'warn');
  out(['ok' => true]);
}

if ($action === 'set_note') {
  $uid = $body['uid'] ?? '';
  if ($uid === '') out(['error' => 'bad input']);
  try { $pdo->prepare('UPDATE users SET admin_note=? WHERE uid=?')->execute([substr((string)($body['note'] ?? ''), 0, 2000), $uid]); }
  catch (Throwable $e) { out(['error' => 'note column missing — run migrate.php']); }
  hp_log('admin_note', '', $uid);
  out(['ok' => true]);
}

if ($action === 'reset_trial') {
  $uid = $body['uid'] ?? '';
  if ($uid === '') out(['error' => 'bad input']);
  $pdo->prepare('DELETE FROM analysis_usage WHERE uid=?')->execute([$uid]);
  hp_log('admin_reset_trial', '', $uid, 'warn');
  out(['ok' => true]);
}

if ($action === 'ban_user') {
  $uid = $body['uid'] ?? ''; $banned = !empty($body['banned']) ? 1 : 0;
  if ($uid === '') out(['error' => 'bad input']);
  $pdo->prepare('UPDATE users SET banned=? WHERE uid=?')->execute([$banned, $uid]);
  hp_log($banned ? 'admin_ban' : 'admin_unban', '', $uid, 'warn');
  out(['ok' => true, 'banned' => $banned]);
}

if ($action === 'delete_user') {
  $uid = $body['uid'] ?? '';
  if ($uid === '') out(['error' => 'bad input']);
  try {
    $pdo->beginTransaction();
    foreach (['investments', 'history', 'watchlist', 'analysis_usage', 'subscriptions', 'profiles', 'payments'] as $t) {
      try { $pdo->prepare("DELETE FROM $t WHERE uid=?")->execute([$uid]); } catch (Throwable $e) {}
    }
    $pdo->prepare('DELETE FROM users WHERE uid=?')->execute([$uid]);
    $pdo->commit();
  } catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); out(['error' => $e->getMessage()]); }
  hp_log('admin_delete_user', '', $uid, 'warn');
  out(['ok' => true]);
}

if ($action === 'set_tier') {
  $uid = $body['uid'] ?? ''; $tier = $body['tier'] ?? 'free';
  if ($uid === '' || !in_array($tier, ['free', 'plan1', 'plan2', 'plan3'], true)) out(['error' => 'bad input']);
  $status = $tier === 'free' ? 'inactive' : 'active';
  $pdo->prepare('INSERT INTO subscriptions (uid,tier,status) VALUES (?,?,?)
                 ON DUPLICATE KEY UPDATE tier=VALUES(tier), status=VALUES(status)')->execute([$uid, $tier, $status]);
  hp_log('admin_set_tier', $tier, $uid, 'warn');
  out(['ok' => true]);
}

/* ---------------------------------------------------------------- SUBSCRIPTIONS & PAYMENTS */
if ($action === 'subs') {
  $rows = $pdo->query('SELECT s.uid, u.email, s.tier, s.status, s.stripe_customer_id, s.stripe_subscription_id,
      s.current_period_end, UNIX_TIMESTAMP(s.updated_at)*1000 updated
    FROM subscriptions s LEFT JOIN users u ON u.uid=s.uid
    WHERE s.tier<>"free" OR s.status="active" ORDER BY s.updated_at DESC')->fetchAll();
  foreach ($rows as &$r) $r['current_period_end'] = (int)$r['current_period_end'];
  out(['subs' => $rows]);
}

if ($action === 'cancel_sub') {
  $uid = $body['uid'] ?? '';
  if ($uid === '') out(['error' => 'bad input']);
  $pdo->prepare("UPDATE subscriptions SET status='canceled' WHERE uid=?")->execute([$uid]);
  hp_log('admin_cancel_sub', '', $uid, 'warn');
  out(['ok' => true]);
}

if ($action === 'reactivate_sub') {
  $uid = $body['uid'] ?? '';
  if ($uid === '') out(['error' => 'bad input']);
  $pdo->prepare("UPDATE subscriptions SET status='active' WHERE uid=? AND tier<>'free'")->execute([$uid]);
  hp_log('admin_reactivate_sub', '', $uid, 'warn');
  out(['ok' => true]);
}

if ($action === 'extend_sub') {
  $uid = $body['uid'] ?? ''; $days = max(1, (int)($body['days'] ?? 30));
  if ($uid === '') out(['error' => 'bad input']);
  $q = $pdo->prepare('SELECT current_period_end FROM subscriptions WHERE uid=?');
  $q->execute([$uid]);
  $cur = (int)$q->fetchColumn();
  $base = $cur > time() ? $cur : time();
  $pdo->prepare("UPDATE subscriptions SET current_period_end=?, status='active' WHERE uid=?")
      ->execute([$base + $days * 86400, $uid]);
  hp_log('admin_extend_sub', "$days days", $uid, 'warn');
  out(['ok' => true]);
}

if ($action === 'payments') {
  $rows = $pdo->query('SELECT p.id, p.uid, COALESCE(p.email,u.email) email, p.plan, p.amount, p.currency,
      p.stripe_session, UNIX_TIMESTAMP(p.created_at)*1000 at
    FROM payments p LEFT JOIN users u ON u.uid=p.uid ORDER BY p.created_at DESC LIMIT 200')->fetchAll();
  foreach ($rows as &$r) $r['amount'] = (float)$r['amount'];
  out(['payments' => $rows, 'total' => round((float)scalar($pdo, 'SELECT COALESCE(SUM(amount),0) FROM payments'), 2)]);
}

/* ---------------------------------------------------------------- AI PICKS */
if ($action === 'ai_picks') {
  $rows = $pdo->query('SELECT symbol, data, UNIX_TIMESTAMP(updated_at)*1000 at FROM ai_analysis ORDER BY updated_at DESC')->fetchAll();
  out(['picks' => array_map(function ($r) {
    $d = json_decode($r['data'], true) ?: [];
    return ['symbol' => $r['symbol'], 'verdict' => $d['verdict'] ?? '', 'score' => $d['score'] ?? null,
            'slPct' => $d['slPct'] ?? null, 't1Pct' => $d['t1Pct'] ?? null, 'term' => $d['term'] ?? '',
            'reason' => $d['reason'] ?? ($d['summary'] ?? ''), 'at' => (int)$r['at']];
  }, $rows)]);
}

if ($action === 'ai_pick_set') {
  $sym = strtoupper(trim($body['symbol'] ?? ''));
  if ($sym === '') out(['error' => 'bad symbol']);
  $q = $pdo->prepare('SELECT data FROM ai_analysis WHERE symbol=?');
  $q->execute([$sym]);
  $d = json_decode($q->fetchColumn() ?: '', true) ?: [];
  if (isset($body['verdict']) && in_array($body['verdict'], ['buy', 'hold', 'avoid'], true)) $d['verdict'] = $body['verdict'];
  if (isset($body['score']) && $body['score'] !== '') $d['score'] = max(0, min(100, (int)$body['score']));
  if (isset($body['slPct']) && $body['slPct'] !== '') $d['slPct'] = (float)$body['slPct'];
  if (isset($body['t1Pct']) && $body['t1Pct'] !== '') $d['t1Pct'] = (float)$body['t1Pct'];
  if (isset($body['term']) && $body['term'] !== '') $d['term'] = substr((string)$body['term'], 0, 12);
  if (isset($body['reason'])) $d['reason'] = substr((string)$body['reason'], 0, 600);
  $d['aiReal'] = true; $d['editedByAdmin'] = true;
  $pdo->prepare('INSERT INTO ai_analysis (symbol,data) VALUES (?,?) ON DUPLICATE KEY UPDATE data=VALUES(data)')
      ->execute([$sym, json_encode($d)]);
  hp_log('admin_edit_pick', $sym . ' ' . ($d['verdict'] ?? ''), null, 'warn');
  out(['ok' => true]);
}

if ($action === 'ai_pick_delete') {
  $sym = strtoupper(trim($body['symbol'] ?? ''));
  if ($sym === '') out(['error' => 'bad symbol']);
  $pdo->prepare('DELETE FROM ai_analysis WHERE symbol=?')->execute([$sym]);
  hp_log('admin_delete_pick', $sym, null, 'warn');
  out(['ok' => true]);
}

/* Run a fresh AI analysis for ONE symbol, synchronously, and cache it.
   Powers the admin "Analyze" / "Add stock" / "Re-run AI" buttons.
   Takes ~20-60s (Claude + web search). */
if ($action === 'ai_analyze_one') {
  if (($cfg['claude_key'] ?? '') === '') out(['error' => 'no Claude API key set in config.php']);
  $sym  = strtoupper(trim($body['symbol'] ?? ''));
  $name = trim((string)($body['name'] ?? '')) ?: $sym;
  $cls  = ($body['cls'] ?? '') === 'crypto' ? 'crypto' : 'stock';
  if ($sym === '') out(['error' => 'bad symbol']);
  @set_time_limit(150);
  $a = hp_run_ai_analysis($sym, $name, $cls, $cfg);
  if (!$a) out(['error' => 'analysis failed — Claude returned nothing (check API key / credits)']);
  $pdo->prepare('INSERT INTO ai_analysis (symbol,data) VALUES (?,?) ON DUPLICATE KEY UPDATE data=VALUES(data)')
      ->execute([$sym, json_encode($a)]);
  // record the Sharia rulings the engine researched from Musaffa / Zoya / Yaqeen
  if (!empty($a['compliance'])) hp_store_compliance(__DIR__, $sym, $a['compliance']);
  $overall = $a['compliance']['overall'] ?? '';
  hp_log('admin_ai_analyze', $sym . ' ' . ($a['verdict'] ?? '') . ' ' . $overall, null, 'warn');
  out(['ok' => true, 'symbol' => $sym, 'verdict' => $a['verdict'] ?? '', 'score' => $a['score'] ?? null, 'compliance' => $overall]);
}

/* ---------------------------------------------------------------- ASSETS (visibility + trial) */
if ($action === 'assets') {
  // universe = the assets table (the master catalog), enriched with AI picks + compliance
  $comp = require __DIR__ . '/compliance_data.php';
  $picks = [];
  foreach ($pdo->query('SELECT symbol,data FROM ai_analysis') as $r) {
    $d = json_decode($r['data'], true) ?: [];
    $picks[strtoupper($r['symbol'])] = ['verdict' => $d['verdict'] ?? '', 'score' => $d['score'] ?? null];
  }
  $disabled = array_flip(hp_disabled_symbols());
  $trial = array_flip(hp_trial_stocks());
  $list = [];
  try {
    $rows = $pdo->query('SELECT symbol,name,sector,cls,flag,enabled FROM assets ORDER BY sort, symbol')->fetchAll();
  } catch (Throwable $e) { out(['error' => 'assets table missing — run migrate.php']); }
  foreach ($rows as $r) {
    $s = strtoupper($r['symbol']);
    $c = $comp[$s] ?? [];
    $list[] = [
      'symbol'    => $s,
      'name'      => $r['name'],
      'sector'    => $r['sector'],
      'cls'       => $r['cls'],
      'flag'      => $r['flag'],
      'catalogOff' => (int)$r['enabled'] === 0,          // removed from the user catalog entirely
      'disabled'  => isset($disabled[$s]),               // hidden via app-wide setting
      'trial'     => isset($trial[$s]),
      'hasAi'     => isset($picks[$s]),                  // real AI analysis exists (vs none)
      'verdict'   => $picks[$s]['verdict'] ?? '',
      'score'     => $picks[$s]['score'] ?? null,
      'compliance' => $c['overall'] ?? ($c['musaffa'] ?? ''),
    ];
  }
  out(['assets' => $list, 'trialStocks' => hp_trial_stocks(), 'disabled' => hp_disabled_symbols(), 'announcement' => hp_announcement()]);
}

if ($action === 'asset_save') {
  $sym = strtoupper(trim($body['symbol'] ?? ''));
  if ($sym === '' || !preg_match('/^[A-Z0-9.\-]{1,16}$/', $sym)) out(['error' => 'bad symbol']);
  $name = trim((string)($body['name'] ?? '')) ?: $sym;
  $cls  = ($body['cls'] ?? '') === 'crypto' ? 'crypto' : 'stock';
  $sector = substr(trim((string)($body['sector'] ?? '')), 0, 40) ?: ($cls === 'crypto' ? 'Crypto' : '');
  $flag = ($body['flag'] ?? '') !== '' ? substr((string)$body['flag'], 0, 24) : null;
  $enabled = isset($body['enabled']) ? (!empty($body['enabled']) ? 1 : 0) : 1;
  try {
    $pdo->prepare('INSERT INTO assets (symbol,name,sector,cls,flag,enabled) VALUES (?,?,?,?,?,?)
                   ON DUPLICATE KEY UPDATE name=VALUES(name), sector=VALUES(sector), cls=VALUES(cls), flag=VALUES(flag), enabled=VALUES(enabled)')
        ->execute([$sym, $name, $sector, $cls, $flag, $enabled]);
  } catch (Throwable $e) { out(['error' => 'save failed — run migrate.php? ' . $e->getMessage()]); }
  hp_log('admin_asset_save', $sym, null, 'warn');
  out(['ok' => true, 'symbol' => $sym]);
}

/* Discover NEW assets via the AI engine (not already in the catalog). Returns the proposed
   list; the admin UI then adds + analyzes each one so it can show progress and avoid timeouts. */
if ($action === 'discover_assets') {
  if (($cfg['claude_key'] ?? '') === '') out(['error' => 'no Claude API key set in config.php']);
  $count = max(1, min(60, (int)($body['count'] ?? 30)));
  $existing = [];
  try { foreach ($pdo->query('SELECT symbol FROM assets') as $r) $existing[] = strtoupper($r['symbol']); } catch (Throwable $e) {}
  @set_time_limit(120);
  $err = '';
  $found = hp_discover_assets($existing, $count, $cfg, $err);
  if (!$found) out(['error' => 'discovery failed — ' . ($err ?: 'Claude returned nothing (check API key / credits)')]);
  hp_log('admin_discover', count($found) . ' proposed', null, 'warn');
  out(['ok' => true, 'assets' => $found]);
}

if ($action === 'asset_delete') {
  $sym = strtoupper(trim($body['symbol'] ?? ''));
  if ($sym === '') out(['error' => 'bad symbol']);
  $pdo->prepare('DELETE FROM assets WHERE symbol=?')->execute([$sym]);
  $pdo->prepare('DELETE FROM ai_analysis WHERE symbol=?')->execute([$sym]);
  hp_log('admin_asset_delete', $sym, null, 'warn');
  out(['ok' => true]);
}

if ($action === 'toggle_asset') {
  $sym = strtoupper(trim($body['symbol'] ?? ''));
  if ($sym === '') out(['error' => 'bad symbol']);
  $dis = hp_disabled_symbols();
  if (!empty($body['disabled'])) { if (!in_array($sym, $dis, true)) $dis[] = $sym; }
  else $dis = array_values(array_filter($dis, fn($x) => $x !== $sym));
  hp_set_setting('disabled_symbols', $dis);
  hp_log('admin_toggle_asset', $sym . (!empty($body['disabled']) ? ' hidden' : ' shown'), null, 'warn');
  out(['ok' => true, 'disabled' => $dis]);
}

if ($action === 'set_trial') {
  $syms = $body['symbols'] ?? [];
  if (!is_array($syms)) out(['error' => 'bad input']);
  $clean = array_values(array_unique(array_map(fn($s) => strtoupper(trim((string)$s)), array_filter($syms, fn($s) => trim((string)$s) !== ''))));
  hp_set_setting('trial_stocks', $clean);
  hp_log('admin_set_trial', implode(',', $clean), null, 'warn');
  out(['ok' => true, 'trialStocks' => $clean]);
}

if ($action === 'set_announcement') {
  hp_set_setting('announcement', substr((string)($body['text'] ?? ''), 0, 240));
  hp_log('admin_announcement', '', null, 'warn');
  out(['ok' => true]);
}

/* ---------------------------------------------------------------- MONITORING */
if ($action === 'monitor') {
  // 14-day signups (from users.created_at — real history)
  $days = [];
  for ($i = 13; $i >= 0; $i--) $days[date('Y-m-d', strtotime("-$i day"))] = ['signups' => 0, 'events' => 0, 'revenue' => 0];
  foreach ($pdo->query("SELECT DATE(created_at) d, COUNT(*) c FROM users WHERE created_at >= (NOW() - INTERVAL 14 DAY) GROUP BY DATE(created_at)") as $r)
    if (isset($days[$r['d']])) $days[$r['d']]['signups'] = (int)$r['c'];
  try {
    foreach ($pdo->query("SELECT DATE(ts) d, COUNT(*) c FROM app_log WHERE ts >= (NOW() - INTERVAL 14 DAY) GROUP BY DATE(ts)") as $r)
      if (isset($days[$r['d']])) $days[$r['d']]['events'] = (int)$r['c'];
  } catch (Throwable $e) {}
  try {
    foreach ($pdo->query("SELECT DATE(created_at) d, COALESCE(SUM(amount),0) s FROM payments WHERE created_at >= (NOW() - INTERVAL 14 DAY) GROUP BY DATE(created_at)") as $r)
      if (isset($days[$r['d']])) $days[$r['d']]['revenue'] = round((float)$r['s'], 2);
  } catch (Throwable $e) {}
  $chart = [];
  foreach ($days as $d => $v) $chart[] = array_merge(['day' => substr($d, 5)], $v);

  $logs = [];
  try { $logs = $pdo->query('SELECT UNIX_TIMESTAMP(ts)*1000 at, level, event, uid, detail FROM app_log ORDER BY id DESC LIMIT 60')->fetchAll(); } catch (Throwable $e) {}
  $errors = 0;
  try { $errors = (int)scalar($pdo, "SELECT COUNT(*) FROM app_log WHERE level='error' AND ts >= (NOW() - INTERVAL 7 DAY)"); } catch (Throwable $e) {}

  $aiPicks = (int)scalar($pdo, 'SELECT COUNT(*) FROM ai_analysis');
  out([
    'chart'  => $chart,
    'logs'   => $logs,
    'health' => [
      'db'            => 'connected',
      'users'         => (int)scalar($pdo, 'SELECT COUNT(*) FROM users'),
      'aiPicks'       => $aiPicks,
      'aiCostEst'     => round($aiPicks * HP_AI_COST, 2),
      'analysesToday' => (int)scalar($pdo, "SELECT COALESCE(SUM(used),0) FROM analysis_usage WHERE usage_day=CURDATE()"),
      'errors7d'      => $errors,
      'payments'      => (int)scalar($pdo, 'SELECT COUNT(*) FROM payments'),
    ],
  ]);
}

/* ---------------------------------------------------------------- BATCH + COMPLIANCE (unchanged) */
if ($action === 'run_batch') {
  $php = 'C:\\xampp\\php\\php.exe';
  $script = __DIR__ . '\\ai_batch.php';
  @shell_exec('start /B "" "' . $php . '" "' . $script . '" > NUL 2>&1');
  hp_log('admin_run_batch', '', null, 'warn');
  out(['ok' => true, 'message' => 'Batch triggered (runs in background ~40 min).']);
}

if ($action === 'compliance_get') {
  $data = require __DIR__ . '/compliance_data.php';
  out(['rulings' => $data]);
}

if ($action === 'compliance_set') {
  $data = require __DIR__ . '/compliance_data.php';
  $sym = strtoupper(trim($body['symbol'] ?? ''));
  if ($sym === '') out(['error' => 'bad symbol']);
  $entry = [];
  foreach (['musaffa', 'zoya', 'yaqeen'] as $k) {
    $v = $body[$k] ?? 'unknown';
    $entry[$k] = in_array($v, ['halal', 'doubtful', 'haram', 'unknown'], true) ? $v : 'unknown';
  }
  if (!empty($body['overall']) && in_array($body['overall'], ['compliant', 'doubtful', 'haram'], true)) $entry['overall'] = $body['overall'];
  if (isset($body['note']) && $body['note'] !== '') $entry['note'] = substr((string)$body['note'], 0, 80);
  $data[$sym] = $entry;
  $php = "<?php\n/* Curated Sharia rulings — editable via the admin panel or by hand. */\nreturn " . var_export($data, true) . ";\n";
  file_put_contents(__DIR__ . '/compliance_data.php', $php);
  hp_log('admin_compliance', $sym, null, 'warn');
  out(['ok' => true]);
}

http_response_code(400); out(['error' => 'unknown action']);
