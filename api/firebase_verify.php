<?php
/* Dependency-free Firebase ID token verifier (RS256 against Google's public certs). */

function b64url_decode($d) {
  $r = strtr($d, '-_', '+/');
  $pad = strlen($r) % 4;
  if ($pad) $r .= str_repeat('=', 4 - $pad);
  return base64_decode($r);
}

function firebase_fetch_certs() {
  $cacheFile = sys_get_temp_dir() . '/hp_fb_certs.json';
  if (is_file($cacheFile) && (time() - filemtime($cacheFile) < 3600)) {
    $c = json_decode(file_get_contents($cacheFile), true);
    if ($c) return $c;
  }
  $url = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
  $data = @file_get_contents($url);
  if ($data === false && function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
    $data = curl_exec($ch);
    curl_close($ch);
  }
  $certs = json_decode($data, true);
  if ($certs) @file_put_contents($cacheFile, json_encode($certs));
  return $certs ?: [];
}

/* returns ['uid'=>, 'email'=>, 'name'=>] on success, or null on failure */
function firebase_verify_token($jwt, $projectId) {
  $parts = explode('.', $jwt);
  if (count($parts) !== 3) return null;
  list($h64, $p64, $s64) = $parts;
  $header  = json_decode(b64url_decode($h64), true);
  $payload = json_decode(b64url_decode($p64), true);
  $sig     = b64url_decode($s64);
  if (!$header || !$payload) return null;
  if (($header['alg'] ?? '') !== 'RS256') return null;
  $kid = $header['kid'] ?? '';
  if (!$kid) return null;

  $certs = firebase_fetch_certs();
  if (empty($certs[$kid])) return null;
  $pub = openssl_pkey_get_public($certs[$kid]);
  if (!$pub) return null;
  $ok = openssl_verify("$h64.$p64", $sig, $pub, OPENSSL_ALGO_SHA256);
  if ($ok !== 1) return null;

  $now = time();
  if (($payload['aud'] ?? '') !== $projectId) return null;
  if (($payload['iss'] ?? '') !== "https://securetoken.google.com/$projectId") return null;
  if (($payload['exp'] ?? 0) < $now) return null;
  if (($payload['iat'] ?? 0) > $now + 300) return null;
  $uid = $payload['sub'] ?? '';
  if (!$uid) return null;

  return ['uid' => $uid, 'email' => $payload['email'] ?? '', 'name' => $payload['name'] ?? ''];
}
