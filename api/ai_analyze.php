<?php
/* Deep AI analysis for one asset. Serves fresh cache free; otherwise consumes one
   daily-analysis unit and calls Claude. */
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/plans.php';
require_once __DIR__ . '/ai_engine.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$cfg = require __DIR__ . '/config.php';
$pdo = db();
$b = body_json();

$symbol = strtoupper(trim($b['symbol'] ?? ''));
$name   = $b['name'] ?? $symbol;
$cls    = $b['cls'] ?? 'stock';
if ($symbol === '') fail(400, 'bad symbol');

/* 1) serve a fresh cached analysis (< 12h) for free — no quota spent */
$cacheSecs = 12 * 3600;
$q = $pdo->prepare('SELECT data, UNIX_TIMESTAMP(updated_at) AS ts FROM ai_analysis WHERE symbol = ?');
$q->execute([$symbol]);
$row = $q->fetch();
if ($row && (time() - (int)$row['ts'] < $cacheSecs)) {
  echo json_encode(['ok' => true, 'cached' => true, 'analysis' => json_decode($row['data'], true)]);
  exit;
}

/* 2) require the AI to be configured before spending a quota unit */
if (($cfg['claude_key'] ?? '') === '') {
  http_response_code(503);
  echo json_encode(['error' => 'ai_not_configured', 'message' => 'Add your Anthropic key in config.php']);
  exit;
}

/* 3) enforce the tier's daily analysis limit */
$sq = $pdo->prepare('SELECT tier,status FROM subscriptions WHERE uid = ?');
$sq->execute([$uid]);
$tier = hp_effective_tier($sq->fetch());
$allow = hp_allowance($tier);
if ($allow <= 0) { http_response_code(403); echo json_encode(['error' => 'no_analysis_on_free']); exit; }

$today = date('Y-m-d');
$pdo->beginTransaction();
try {
  $uq = $pdo->prepare('SELECT usage_day,used FROM analysis_usage WHERE uid = ? FOR UPDATE');
  $uq->execute([$uid]);
  $usage = $uq->fetch();
  $used = ($usage && $usage['usage_day'] === $today) ? (int)$usage['used'] : 0;
  if ($used >= $allow) { $pdo->rollBack(); http_response_code(429); echo json_encode(['error' => 'daily_limit_reached', 'allowance' => $allow]); exit; }
  $used++;
  $pdo->prepare('INSERT INTO analysis_usage (uid,usage_day,used) VALUES (?,?,?)
                 ON DUPLICATE KEY UPDATE usage_day=VALUES(usage_day), used=VALUES(used)')
      ->execute([$uid, $today, $used]);
  $pdo->commit();
} catch (Exception $e) { $pdo->rollBack(); fail(500, 'db error'); }

/* 4) run the analysis and cache it */
$analysis = hp_run_ai_analysis($symbol, $name, $cls, $cfg);
if (!$analysis) { http_response_code(502); echo json_encode(['error' => 'ai_failed', 'message' => 'The AI request failed — check the key/model.']); exit; }

$pdo->prepare('INSERT INTO ai_analysis (symbol,data) VALUES (?,?)
               ON DUPLICATE KEY UPDATE data=VALUES(data)')
    ->execute([$symbol, json_encode($analysis)]);

echo json_encode(['ok' => true, 'cached' => false, 'analysis' => $analysis, 'used' => $used, 'allowance' => $allow]);
