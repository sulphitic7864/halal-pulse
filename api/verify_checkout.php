<?php
/* Fallback tier activation for environments Stripe webhooks can't reach (e.g. localhost).
   The client calls this on return from Checkout with the session_id; we fetch the session
   from Stripe, confirm it's paid and belongs to this user, then set the tier. */
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/plans.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$cfg = require __DIR__ . '/config.php';
$b = body_json();

$sessionId = $b['session_id'] ?? '';
$secret = $cfg['stripe_secret'] ?? '';
if ($sessionId === '' || $secret === '') fail(400, 'missing session or stripe not configured');

$ch = curl_init('https://api.stripe.com/v1/checkout/sessions/' . urlencode($sessionId));
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $secret],
  CURLOPT_TIMEOUT => 20,
]);
$resp = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
$s = json_decode($resp, true);
if ($code < 200 || $code >= 300 || !$s) fail(502, 'could not verify session');

// the session must belong to this user and be paid
$sessUid = $s['client_reference_id'] ?? ($s['metadata']['uid'] ?? '');
$plan = $s['metadata']['plan'] ?? '';
$paid = ($s['payment_status'] ?? '') === 'paid' || ($s['status'] ?? '') === 'complete';

if ($sessUid !== $uid) fail(403, 'session does not belong to this user');
if (!$paid || !in_array($plan, ['plan1', 'plan2', 'plan3'], true)) { echo json_encode(['ok' => false, 'status' => $s['payment_status'] ?? 'unknown']); exit; }

$pdo = db();
$pdo->prepare('INSERT INTO subscriptions (uid,tier,status,stripe_subscription_id,stripe_customer_id)
               VALUES (?,?,?,?,?)
               ON DUPLICATE KEY UPDATE tier=VALUES(tier), status=VALUES(status),
                 stripe_subscription_id=VALUES(stripe_subscription_id), stripe_customer_id=VALUES(stripe_customer_id)')
    ->execute([$uid, $plan, 'active', $s['subscription'] ?? null, $s['customer'] ?? null]);

// record the payment (idempotent on the Stripe session id) + log it
try {
  $amount = isset($s['amount_total']) ? round(((int)$s['amount_total']) / 100, 2) : (hp_plans()[$plan]['price'] ?? 0);
  $dup = $pdo->prepare('SELECT 1 FROM payments WHERE stripe_session=?');
  $dup->execute([$sessionId]);
  if (!$dup->fetchColumn()) {
    $pdo->prepare('INSERT INTO payments (uid,email,plan,amount,currency,stripe_session,stripe_sub)
                   VALUES (?,?,?,?,?,?,?)')
        ->execute([$uid, $u['email'] ?? '', $plan, $amount, $s['currency'] ?? 'usd', $sessionId, $s['subscription'] ?? '']);
    hp_log('payment', $plan . ' $' . $amount, $uid);
  }
} catch (Throwable $e) { /* payments table optional */ }

echo json_encode(['ok' => true, 'tier' => $plan]);
