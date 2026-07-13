<?php
/* Real upcoming earnings dates (Finnhub calendar), filtered to the app's universe. Public + cached 6h. */
require_once __DIR__ . '/_auth.php';   // for send_cors()
send_cors();

$FINNHUB = 'd97vqp1r01qng2npsrqgd97vqp1r01qng2npsrr0';
$UNIVERSE = ['AAPL','MSFT','NVDA','GOOGL','AMD','ADBE','CRM','ORCL','QCOM','AVGO','TXN','MU','AMAT','ASML','CSCO','NOW','PLTR','SHOP','JNJ','PFE','MRK','ABBV','LLY','TMO','ISRG','MDT','AMGN','PG','COST','WMT','NKE','HD','CAT','DE','GE','UNP','SBUX','MCD','KO','XOM','LMT','TSLA','JPM','BAC'];

$cacheFile = sys_get_temp_dir() . '/hp_earnings.json';
if (is_file($cacheFile) && (time() - filemtime($cacheFile) < 6 * 3600)) {
  echo file_get_contents($cacheFile);
  exit;
}

$from = date('Y-m-d');
$to   = date('Y-m-d', strtotime('+60 days'));
$url  = "https://finnhub.io/api/v1/calendar/earnings?from=$from&to=$to&token=$FINNHUB";
$data = @file_get_contents($url);
if ($data === false && function_exists('curl_init')) {
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20]);
  $data = curl_exec($ch);
  curl_close($ch);
}
$j = json_decode($data, true);

$uni = array_flip($UNIVERSE);
$byDate = [];
foreach (($j['earningsCalendar'] ?? []) as $e) {
  $sym = $e['symbol'] ?? '';
  $date = $e['date'] ?? '';
  if ($sym === '' || $date === '' || !isset($uni[$sym])) continue;
  // keep the earliest upcoming date per symbol
  if (!isset($byDate[$sym]) || $date < $byDate[$sym]) $byDate[$sym] = $date;
}
$rows = [];
foreach ($byDate as $sym => $date) $rows[] = ['symbol' => $sym, 'date' => $date];
usort($rows, fn($a, $b) => strcmp($a['date'], $b['date']));
$rows = array_slice($rows, 0, 8);

$resp = json_encode(['earnings' => $rows, 'updatedAt' => time() * 1000]);
@file_put_contents($cacheFile, $resp);
echo $resp;
