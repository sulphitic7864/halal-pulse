<?php
/* Plan definitions — the single source of truth for tiers, prices, and daily analysis limits. */
require_once __DIR__ . '/settings_lib.php';

function hp_plans() {
  return [
    'free'  => ['label' => 'Free trial', 'price' => 0.0,   'perDay' => 0],
    'plan1' => ['label' => 'Starter',    'price' => 49.99, 'perDay' => 1],
    'plan2' => ['label' => 'Pro',        'price' => 69.99, 'perDay' => 3],
    'plan3' => ['label' => 'Elite',      'price' => 99.99, 'perDay' => 5],
  ];
}

/* stocks shown to free / unsubscribed users (same for everyone) — admin-editable */
function hp_trial_stocks() {
  $v = hp_setting('trial_stocks', ['AAPL', 'BTC']);
  return (is_array($v) && count($v)) ? array_values(array_map('strval', $v)) : ['AAPL', 'BTC'];
}

/* symbols the admin has hidden from the whole app */
function hp_disabled_symbols() {
  $v = hp_setting('disabled_symbols', []);
  return is_array($v) ? array_values(array_map('strtoupper', $v)) : [];
}

/* optional announcement banner shown in the app */
function hp_announcement() {
  $v = hp_setting('announcement', '');
  return is_string($v) ? $v : '';
}

function hp_allowance($tier) {
  $p = hp_plans();
  return isset($p[$tier]) ? $p[$tier]['perDay'] : 0;
}

/* the tier only counts if the subscription is active */
function hp_effective_tier($row) {
  if ($row && ($row['status'] ?? '') === 'active' && isset($row['tier'])) return $row['tier'];
  return 'free';
}
