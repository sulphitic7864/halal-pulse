<?php
require_once __DIR__ . '/_auth.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$b = body_json();
$pdo = db();

$id = (int)($b['id'] ?? 0);
$sellPrice = (float)($b['sellPrice'] ?? 0);
if ($id <= 0 || $sellPrice <= 0) fail(400, 'bad input');

$pdo->beginTransaction();
try {
  $q = $pdo->prepare('SELECT * FROM investments WHERE id = ? AND uid = ? FOR UPDATE');
  $q->execute([$id, $uid]);
  $inv = $q->fetch();
  if (!$inv) { $pdo->rollBack(); fail(404, 'not found'); }

  $amount = (float)$inv['amount'];
  $entry  = (float)$inv['entry'] ?: 1;
  $value  = $amount * ($sellPrice / $entry);
  $pl     = $value - $amount;

  $pdo->prepare('INSERT INTO history (uid,symbol,name,cls,term,amount,entry,sell_price,value,pl)
                 VALUES (?,?,?,?,?,?,?,?,?,?)')
      ->execute([$uid, $inv['symbol'], $inv['name'], $inv['cls'], $inv['term'], $amount, $entry, $sellPrice, $value, $pl]);
  $hid = (int)$pdo->lastInsertId();

  $pdo->prepare('UPDATE profiles SET funds = funds + ?, realized = realized + ? WHERE uid = ?')
      ->execute([$value, $pl, $uid]);
  $pdo->prepare('DELETE FROM investments WHERE id = ? AND uid = ?')->execute([$id, $uid]);
  $pdo->commit();

  echo json_encode(['ok' => true, 'historyId' => $hid, 'value' => $value, 'pl' => $pl]);
} catch (Exception $e) {
  $pdo->rollBack();
  fail(500, 'db error');
}
