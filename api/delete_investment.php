<?php
require_once __DIR__ . '/_auth.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$b = body_json();
$pdo = db();

$id = (int)($b['id'] ?? 0);
if ($id <= 0) fail(400, 'bad input');

$pdo->beginTransaction();
try {
  $q = $pdo->prepare('SELECT amount FROM investments WHERE id = ? AND uid = ? FOR UPDATE');
  $q->execute([$id, $uid]);
  $row = $q->fetch();
  if (!$row) { $pdo->rollBack(); fail(404, 'not found'); }

  $pdo->prepare('UPDATE profiles SET funds = funds + ? WHERE uid = ?')->execute([(float)$row['amount'], $uid]);
  $pdo->prepare('DELETE FROM investments WHERE id = ? AND uid = ?')->execute([$id, $uid]);
  $pdo->commit();
  echo json_encode(['ok' => true]);
} catch (Exception $e) {
  $pdo->rollBack();
  fail(500, 'db error');
}
