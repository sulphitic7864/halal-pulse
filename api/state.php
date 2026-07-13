<?php
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/plans.php';
send_cors();
$u = require_user();
$uid = $u['uid'];
$pdo = db();

$fnum = fn($v) => $v === null ? null : (float)$v;

$p = $pdo->prepare('SELECT risk,funds,realized,onboarded,theme,lang,currency FROM profiles WHERE uid=?');
$p->execute([$uid]);
$profile = $p->fetch();
if ($profile) {
  $profile['funds']     = (float)$profile['funds'];
  $profile['realized']  = (float)$profile['realized'];
  $profile['onboarded'] = (int)$profile['onboarded'];
}

$inv = $pdo->prepare('SELECT id,symbol AS t,name,cls,term,amount,base,entry,sl,target,external FROM investments WHERE uid=? ORDER BY id');
$inv->execute([$uid]);
$investments = array_map(function ($r) {
  return [
    'id' => (int)$r['id'], 't' => $r['t'], 'name' => $r['name'], 'cls' => $r['cls'], 'term' => $r['term'],
    'amount' => (float)$r['amount'], 'base' => (float)$r['base'], 'entry' => (float)$r['entry'],
    'sl' => (float)$r['sl'], 'target' => (float)$r['target'], 'external' => (int)$r['external'] === 1,
  ];
}, $inv->fetchAll());

$his = $pdo->prepare('SELECT id,symbol AS t,name,cls,term,amount,entry,sell_price,value,pl,UNIX_TIMESTAMP(sold_at)*1000 AS date FROM history WHERE uid=? ORDER BY sold_at DESC');
$his->execute([$uid]);
$history = array_map(function ($r) {
  return [
    'id' => (int)$r['id'], 't' => $r['t'], 'name' => $r['name'], 'cls' => $r['cls'], 'term' => $r['term'],
    'amount' => (float)$r['amount'], 'entry' => (float)$r['entry'], 'sellPrice' => (float)$r['sell_price'],
    'value' => (float)$r['value'], 'pl' => (float)$r['pl'], 'date' => (int)$r['date'],
  ];
}, $his->fetchAll());

$w = $pdo->prepare('SELECT symbol,snapshot FROM watchlist WHERE uid=? ORDER BY id');
$w->execute([$uid]);
$watchlist = array_map(fn($r) => ['symbol' => $r['symbol'], 'snapshot' => json_decode($r['snapshot'], true)], $w->fetchAll());

// subscription + today's analysis usage
$sq = $pdo->prepare('SELECT tier,status,current_period_end FROM subscriptions WHERE uid=?');
$sq->execute([$uid]);
$sub = $sq->fetch();
$tier = hp_effective_tier($sub);
$allowance = hp_allowance($tier);

$uq = $pdo->prepare('SELECT usage_day,used FROM analysis_usage WHERE uid=?');
$uq->execute([$uid]);
$usage = $uq->fetch();
$usedToday = ($usage && $usage['usage_day'] === date('Y-m-d')) ? (int)$usage['used'] : 0;

echo json_encode([
  'user'        => ['uid' => $uid, 'email' => $u['email'], 'name' => $u['name']],
  'profile'     => $profile,
  'investments' => $investments,
  'history'     => $history,
  'watchlist'   => $watchlist,
  'subscription' => [
    'tier'       => $tier,
    'status'     => $sub['status'] ?? 'inactive',
    'perDay'     => $allowance,
    'usedToday'  => $usedToday,
    'remaining'  => max(0, $allowance - $usedToday),
    'periodEnd'  => (int)($sub['current_period_end'] ?? 0),
  ],
  'trialStocks' => hp_trial_stocks(),
  'disabledSymbols' => hp_disabled_symbols(),
  'announcement' => hp_announcement(),
  'plans'       => hp_plans(),
]);
