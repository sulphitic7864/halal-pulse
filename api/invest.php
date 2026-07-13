<?php
require_once __DIR__ . '/_auth.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$b = body_json();
$pdo = db();

$sym = trim($b['symbol'] ?? '');
$amount = (float)($b['amount'] ?? 0);
if ($sym === '' || $amount <= 0) fail(400, 'bad input');

$pdo->beginTransaction();
try {
  $q = $pdo->prepare('SELECT funds FROM profiles WHERE uid = ? FOR UPDATE');
  $q->execute([$uid]);
  $funds = (float)$q->fetchColumn();
  if ($amount > $funds + 0.01) { $pdo->rollBack(); fail(400, 'insufficient funds'); }

  $ins = $pdo->prepare('INSERT INTO investments (uid,symbol,name,cls,term,amount,base,entry,sl,target,external)
                        VALUES (?,?,?,?,?,?,?,?,?,?,?)');
  $ins->execute([
    $uid, $sym, $b['name'] ?? '', $b['cls'] ?? 'stock', $b['term'] ?? 'short', $amount,
    (float)($b['base'] ?? 0), (float)($b['entry'] ?? 0), (float)($b['sl'] ?? 0), (float)($b['target'] ?? 0),
    !empty($b['external']) ? 1 : 0,
  ]);
  $id = (int)$pdo->lastInsertId();
  $pdo->prepare('UPDATE profiles SET funds = funds - ? WHERE uid = ?')->execute([$amount, $uid]);
  $pdo->commit();
  echo json_encode(['ok' => true, 'id' => $id, 'funds' => $funds - $amount]);
} catch (Exception $e) {
  $pdo->rollBack();
  fail(500, 'db error');
}
