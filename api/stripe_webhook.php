<?php
/* Stripe webhook — Stripe calls this to tell us about payments/subscriptions.
   Set the endpoint URL + signing secret (whsec_...) in the Stripe dashboard + config.php. */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/plans.php';
$cfg = require __DIR__ . '/config.php';

$payload = file_get_contents('php://input');
$sigHeader = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';
$secret = $cfg['stripe_webhook_secret'] ?? '';

/* verify Stripe signature (t=timestamp,v1=signature) */
function stripe_sig_ok($payload, $header, $secret) {
  if ($secret === '' || $header === '') return false;
  $t = null; $v1 = [];
  foreach (explode(',', $header) as $part) {
    $kv = explode('=', $part, 2);
    if (count($kv) !== 2) continue;
    if ($kv[0] === 't') $t = $kv[1];
    if ($kv[0] === 'v1') $v1[] = $kv[1];
  }
  if (!$t) return false;
  $expected = hash_hmac('sha256', $t . '.' . $payload, $secret);
  foreach ($v1 as $sig) if (hash_equals($expected, $sig)) return true;
  return false;
}

if (!stripe_sig_ok($payload, $sigHeader, $secret)) { http_response_code(400); echo 'bad signature'; exit; }

$event = json_decode($payload, true);
$type = $event['type'] ?? '';
$obj = $event['data']['object'] ?? [];
$pdo = db();

function set_tier($pdo, $uid, $tier, $status, $subId = null, $custId = null, $periodEnd = 0) {
  $pdo->prepare('INSERT INTO subscriptions (uid,tier,status,stripe_subscription_id,stripe_customer_id,current_period_end)
                 VALUES (?,?,?,?,?,?)
                 ON DUPLICATE KEY UPDATE tier=VALUES(tier), status=VALUES(status),
                   stripe_subscription_id=COALESCE(VALUES(stripe_subscription_id),stripe_subscription_id),
                   stripe_customer_id=COALESCE(VALUES(stripe_customer_id),stripe_customer_id),
                   current_period_end=VALUES(current_period_end)')
      ->execute([$uid, $tier, $status, $subId, $custId, $periodEnd]);
}

if ($type === 'checkout.session.completed') {
  $uid = $obj['client_reference_id'] ?? ($obj['metadata']['uid'] ?? '');
  $plan = $obj['metadata']['plan'] ?? '';
  if ($uid && $plan) set_tier($pdo, $uid, $plan, 'active', $obj['subscription'] ?? null, $obj['customer'] ?? null, 0);
} elseif ($type === 'customer.subscription.updated' || $type === 'customer.subscription.created') {
  $uid = $obj['metadata']['uid'] ?? '';
  $plan = $obj['metadata']['plan'] ?? '';
  $status = ($obj['status'] ?? '') === 'active' || ($obj['status'] ?? '') === 'trialing' ? 'active' : ($obj['status'] ?? 'inactive');
  if ($uid && $plan) set_tier($pdo, $uid, $plan, $status === 'active' ? 'active' : $status, $obj['id'] ?? null, $obj['customer'] ?? null, (int)($obj['current_period_end'] ?? 0));
} elseif ($type === 'customer.subscription.deleted') {
  $uid = $obj['metadata']['uid'] ?? '';
  if ($uid) set_tier($pdo, $uid, 'free', 'canceled', $obj['id'] ?? null, $obj['customer'] ?? null, 0);
}

http_response_code(200);
echo json_encode(['received' => true]);
