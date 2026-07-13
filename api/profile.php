<?php
require_once __DIR__ . '/_auth.php';
send_cors();
$u = require_user();
$b = body_json();
$pdo = db();

$allowed = ['risk' => 's', 'funds' => 'f', 'realized' => 'f', 'onboarded' => 'i', 'theme' => 's', 'lang' => 's', 'currency' => 's'];
$sets = []; $vals = [];
foreach ($allowed as $k => $type) {
  if (array_key_exists($k, $b)) {
    $sets[] = "$k = ?";
    $vals[] = $type === 'f' ? (float)$b[$k] : ($type === 'i' ? (int)$b[$k] : $b[$k]);
  }
}
if ($sets) {
  $vals[] = $u['uid'];
  $pdo->prepare('UPDATE profiles SET ' . implode(', ', $sets) . ' WHERE uid = ?')->execute($vals);
}
echo json_encode(['ok' => true]);
