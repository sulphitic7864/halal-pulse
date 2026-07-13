<?php
/* CLI batch: AI-analyze the universe once and cache it (shared by all users).
   Usage:  php ai_batch.php [limit]   — analyzes up to [limit] not-fresh assets (default all).
   Resumable: skips assets analyzed in the last 20h. Run daily via Task Scheduler for fresh picks. */
if (php_sapi_name() !== 'cli') { http_response_code(403); echo 'CLI only'; exit; }
set_time_limit(0);

$cfg = require __DIR__ . '/config.php';
require __DIR__ . '/db.php';
require __DIR__ . '/ai_engine.php';
$pdo = db();

$limit = isset($argv[1]) ? (int)$argv[1] : 999;
$freshSecs = 20 * 3600;

// non-hidden universe (business-haram JPM/BAC/MCD/LMT/AAVE/MKR are excluded — they never show)
$UNIVERSE = [
  ['AAPL','Apple Inc.','stock'], ['MSFT','Microsoft','stock'], ['NVDA','NVIDIA','stock'], ['GOOGL','Alphabet','stock'],
  ['AMD','AMD','stock'], ['ADBE','Adobe','stock'], ['CRM','Salesforce','stock'], ['ORCL','Oracle','stock'],
  ['QCOM','Qualcomm','stock'], ['AVGO','Broadcom','stock'], ['TXN','Texas Instruments','stock'], ['MU','Micron','stock'],
  ['AMAT','Applied Materials','stock'], ['ASML','ASML','stock'], ['CSCO','Cisco','stock'], ['NOW','ServiceNow','stock'],
  ['PLTR','Palantir','stock'], ['SHOP','Shopify','stock'], ['JNJ','Johnson & Johnson','stock'], ['PFE','Pfizer','stock'],
  ['MRK','Merck','stock'], ['ABBV','AbbVie','stock'], ['LLY','Eli Lilly','stock'], ['TMO','Thermo Fisher','stock'],
  ['ISRG','Intuitive Surgical','stock'], ['MDT','Medtronic','stock'], ['AMGN','Amgen','stock'], ['PG','Procter & Gamble','stock'],
  ['COST','Costco','stock'], ['WMT','Walmart','stock'], ['NKE','Nike','stock'], ['HD','Home Depot','stock'],
  ['CAT','Caterpillar','stock'], ['DE','Deere & Co.','stock'], ['GE','GE Aerospace','stock'], ['UNP','Union Pacific','stock'],
  ['SBUX','Starbucks','stock'], ['KO','Coca-Cola','stock'], ['XOM','Exxon Mobil','stock'], ['TSLA','Tesla','stock'],
  ['BTC','Bitcoin','crypto'], ['ETH','Ethereum','crypto'], ['ADA','Cardano','crypto'], ['SOL','Solana','crypto'],
  ['DOT','Polkadot','crypto'], ['LINK','Chainlink','crypto'], ['MATIC','Polygon','crypto'], ['LTC','Litecoin','crypto'],
  ['AVAX','Avalanche','crypto'], ['ALGO','Algorand','crypto'], ['XLM','Stellar','crypto'], ['ATOM','Cosmos','crypto'],
  ['BNB','BNB','crypto'],
];

$done = 0;
foreach ($UNIVERSE as [$sym, $name, $cls]) {
  if ($done >= $limit) break;
  $q = $pdo->prepare('SELECT UNIX_TIMESTAMP(updated_at) AS ts FROM ai_analysis WHERE symbol = ?');
  $q->execute([$sym]);
  $row = $q->fetch();
  if ($row && time() - (int)$row['ts'] < $freshSecs) { echo "skip $sym (fresh)\n"; continue; }

  echo "analyzing $sym ($name)...\n"; @flush();
  $a = hp_run_ai_analysis($sym, $name, $cls, $cfg);
  if ($a) {
    $pdo->prepare('INSERT INTO ai_analysis (symbol,data) VALUES (?,?) ON DUPLICATE KEY UPDATE data=VALUES(data)')
        ->execute([$sym, json_encode($a)]);
    if (!empty($a['compliance'])) hp_store_compliance(__DIR__, $sym, $a['compliance']);
    echo "  OK: {$a['verdict']} score={$a['score']} sl={$a['slPct']} t1={$a['t1Pct']} term={$a['term']} compliance=" . ($a['compliance']['overall'] ?? '?') . "\n";
    $done++;
  } else {
    echo "  FAIL\n";
  }
  usleep(400000);
}
echo "batch done ($done analyzed)\n";
