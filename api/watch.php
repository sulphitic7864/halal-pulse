<?php
require_once __DIR__ . '/_auth.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$b = body_json();
$pdo = db();

$action = $b['action'] ?? '';
$symbol = trim($b['symbol'] ?? '');
if ($symbol === '') fail(400, 'bad input');

if ($action === 'add') {
  $snapshot = isset($b['snapshot']) ? json_encode($b['snapshot']) : null;
  $pdo->prepare('INSERT INTO watchlist (uid,symbol,snapshot) VALUES (?,?,?)
                 ON DUPLICATE KEY UPDATE snapshot = VALUES(snapshot)')
      ->execute([$uid, $symbol, $snapshot]);
} elseif ($action === 'remove') {
  $pdo->prepare('DELETE FROM watchlist WHERE uid = ? AND symbol = ?')->execute([$uid, $symbol]);
} else {
  fail(400, 'bad action');
}
echo json_encode(['ok' => true]);
