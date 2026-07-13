<?php
/* Creates a Stripe Checkout session for a plan and returns its URL.
   Works once stripe_secret + stripe_prices are set in config.php. */
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/plans.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$cfg = require __DIR__ . '/config.php';
$b = body_json();

$plan = $b['plan'] ?? '';
if (!in_array($plan, ['plan1', 'plan2', 'plan3'], true)) fail(400, 'bad plan');

$secret = $cfg['stripe_secret'] ?? '';
$price  = $cfg['stripe_prices'][$plan] ?? '';
if ($secret === '' || $price === '') {
  http_response_code(503);
  echo json_encode(['error' => 'payments_not_configured', 'message' => 'Stripe keys not set yet.']);
  exit;
}

$fields = [
  'mode' => 'subscription',
  'success_url' => rtrim($cfg['app_url'], '/') . '/?checkout=success&session_id={CHECKOUT_SESSION_ID}',
  'cancel_url'  => rtrim($cfg['app_url'], '/') . '/?checkout=cancel',
  'client_reference_id' => $uid,
  'line_items[0][price]' => $price,
  'line_items[0][quantity]' => 1,
  'metadata[uid]' => $uid,
  'metadata[plan]' => $plan,
  'subscription_data[metadata][uid]' => $uid,
  'subscription_data[metadata][plan]' => $plan,
];
if (!empty($u['email'])) $fields['customer_email'] = $u['email'];

$ch = curl_init('https://api.stripe.com/v1/checkout/sessions');
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => http_build_query($fields),
  CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $secret],
  CURLOPT_TIMEOUT => 20,
]);
$resp = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$data = json_decode($resp, true);
if ($code >= 200 && $code < 300 && !empty($data['url'])) {
  echo json_encode(['ok' => true, 'url' => $data['url']]);
} else {
  http_response_code(502);
  echo json_encode(['error' => 'stripe_error', 'detail' => $data['error']['message'] ?? 'unknown']);
}
