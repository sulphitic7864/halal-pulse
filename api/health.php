<?php
require_once __DIR__ . '/_auth.php';
send_cors();
try {
  $pdo = db();
  $n = $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
  echo json_encode(['ok' => true, 'db' => 'connected', 'users' => (int)$n, 'php' => PHP_VERSION, 'openssl' => extension_loaded('openssl')]);
} catch (Exception $e) {
  fail(500, 'db connection failed: ' . $e->getMessage());
}
