<?php
/* Server-enforced daily analysis limit. The client calls this BEFORE running an analysis;
   only a success response should let the UI proceed. */
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/plans.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$pdo = db();

$sq = $pdo->prepare('SELECT tier,status FROM subscriptions WHERE uid=?');
$sq->execute([$uid]);
$tier = hp_effective_tier($sq->fetch());
$allow = hp_allowance($tier);

if ($allow <= 0) { http_response_code(403); echo json_encode(['error' => 'no_analysis_on_free', 'tier' => $tier, 'allowance' => 0]); exit; }

$today = date('Y-m-d');
$pdo->beginTransaction();
try {
  $q = $pdo->prepare('SELECT usage_day,used FROM analysis_usage WHERE uid=? FOR UPDATE');
  $q->execute([$uid]);
  $row = $q->fetch();
  $used = ($row && $row['usage_day'] === $today) ? (int)$row['used'] : 0;

  if ($used >= $allow) {
    $pdo->rollBack();
    http_response_code(429);
    echo json_encode(['error' => 'daily_limit_reached', 'tier' => $tier, 'allowance' => $allow, 'used' => $used]);
    exit;
  }

  $used++;
  $pdo->prepare('INSERT INTO analysis_usage (uid,usage_day,used) VALUES (?,?,?)
                 ON DUPLICATE KEY UPDATE usage_day=VALUES(usage_day), used=VALUES(used)')
      ->execute([$uid, $today, $used]);
  $pdo->commit();

  echo json_encode(['ok' => true, 'tier' => $tier, 'allowance' => $allow, 'used' => $used, 'remaining' => $allow - $used]);
} catch (Exception $e) {
  $pdo->rollBack();
  fail(500, 'db error');
}
