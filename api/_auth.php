<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/firebase_verify.php';
require_once __DIR__ . '/settings_lib.php';

function send_cors() {
  header('Access-Control-Allow-Origin: *');
  header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Id-Token');
  header('Content-Type: application/json');
  if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
}

function fail($code, $msg) { http_response_code($code); echo json_encode(['error' => $msg]); exit; }

function body_json() {
  $d = json_decode(file_get_contents('php://input'), true);
  return is_array($d) ? $d : [];
}

function bearer_token() {
  if (!empty($_SERVER['HTTP_X_ID_TOKEN'])) return trim($_SERVER['HTTP_X_ID_TOKEN']);
  $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
  if (!$hdr && function_exists('apache_request_headers')) {
    foreach (apache_request_headers() as $k => $v) {
      if (strtolower($k) === 'authorization') $hdr = $v;
      if (strtolower($k) === 'x-id-token') return trim($v);
    }
  }
  if (preg_match('/Bearer\s+(.+)/i', $hdr, $m)) return trim($m[1]);
  return '';
}

/* verify Firebase token, upsert the user + ensure a profile row, return the user */
function require_user() {
  $cfg = require __DIR__ . '/config.php';
  $tok = bearer_token();
  if ($tok === '') fail(401, 'missing token');
  $u = firebase_verify_token($tok, $cfg['firebase_project_id']);
  if (!$u) fail(401, 'invalid token');
  $pdo = db();
  $ins = $pdo->prepare('INSERT INTO users (uid,email,name) VALUES (?,?,?)
                 ON DUPLICATE KEY UPDATE email=VALUES(email), name=VALUES(name)');
  $ins->execute([$u['uid'], $u['email'], $u['name']]);
  $pdo->prepare('INSERT IGNORE INTO profiles (uid) VALUES (?)')->execute([$u['uid']]);
  $pdo->prepare('INSERT IGNORE INTO subscriptions (uid) VALUES (?)')->execute([$u['uid']]);

  // brand-new user -> log a signup event
  if ($ins->rowCount() === 1 && function_exists('hp_log')) hp_log('signup', $u['email'] ?? '', $u['uid']);

  // track last-active (column may not exist pre-migration)
  try { $pdo->prepare('UPDATE users SET last_seen=NOW() WHERE uid=?')->execute([$u['uid']]); } catch (Throwable $e) {}

  // suspended accounts are locked out of every authed endpoint
  try {
    $bq = $pdo->prepare('SELECT banned FROM users WHERE uid=?');
    $bq->execute([$u['uid']]);
    if ((int)$bq->fetchColumn() === 1) fail(403, 'account suspended');
  } catch (Throwable $e) { /* column may not exist pre-migration */ }

  return $u;
}
