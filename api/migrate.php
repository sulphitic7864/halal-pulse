<?php
/* One-off migration runner. Visit /api/migrate.php?key=ADMIN_PASSWORD in a browser,
   or run `php migrate.php` on the CLI. Idempotent — safe to run repeatedly. */
require_once __DIR__ . '/db.php';
$cfg = require __DIR__ . '/config.php';

$cli = php_sapi_name() === 'cli';
if (!$cli) {
  header('Content-Type: text/plain');
  if (($_GET['key'] ?? '') !== ($cfg['admin_password'] ?? '')) { http_response_code(403); exit("forbidden\n"); }
}

$pdo = db();
$done = [];

/* run a statement, ignore "already exists / duplicate" style errors */
function try_exec($pdo, $label, $sql, &$done) {
  try { $pdo->exec($sql); $done[] = "OK   $label"; }
  catch (Throwable $e) {
    $m = $e->getMessage();
    if (stripos($m, 'exist') !== false || stripos($m, 'duplicate') !== false) $done[] = "SKIP $label (already there)";
    else $done[] = "FAIL $label: $m";
  }
}

/* users.banned — ADD COLUMN IF NOT EXISTS is MariaDB-only, so detect first */
function has_col($pdo, $col) {
  try { foreach ($pdo->query("SHOW COLUMNS FROM users LIKE '$col'") as $_) return true; } catch (Throwable $e) {}
  return false;
}
if (has_col($pdo, 'banned')) $done[] = "SKIP users.banned (already there)";
else try_exec($pdo, 'users.banned', "ALTER TABLE users ADD COLUMN banned TINYINT(1) NOT NULL DEFAULT 0", $done);

if (has_col($pdo, 'admin_note')) $done[] = "SKIP users.admin_note (already there)";
else try_exec($pdo, 'users.admin_note', "ALTER TABLE users ADD COLUMN admin_note TEXT NULL", $done);

if (has_col($pdo, 'last_seen')) $done[] = "SKIP users.last_seen (already there)";
else try_exec($pdo, 'users.last_seen', "ALTER TABLE users ADD COLUMN last_seen TIMESTAMP NULL DEFAULT NULL", $done);

try_exec($pdo, 'app_settings', "CREATE TABLE IF NOT EXISTS app_settings (
  k VARCHAR(64) PRIMARY KEY, v LONGTEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci", $done);

try_exec($pdo, 'payments', "CREATE TABLE IF NOT EXISTS payments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, uid VARCHAR(128), email VARCHAR(255), plan VARCHAR(16),
  amount DECIMAL(10,2) DEFAULT 0, currency VARCHAR(8) DEFAULT 'usd',
  stripe_session VARCHAR(80), stripe_sub VARCHAR(80),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, KEY (uid), KEY (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci", $done);

try_exec($pdo, 'app_log', "CREATE TABLE IF NOT EXISTS app_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  level VARCHAR(10) DEFAULT 'info', event VARCHAR(40), uid VARCHAR(128), detail TEXT,
  KEY (ts), KEY (level), KEY (event)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci", $done);

/* assets = the master catalog of investable stocks/crypto (replaces the hardcoded BASE list) */
try_exec($pdo, 'assets', "CREATE TABLE IF NOT EXISTS assets (
  symbol VARCHAR(16) PRIMARY KEY, name VARCHAR(120) NOT NULL, sector VARCHAR(40) DEFAULT '',
  cls VARCHAR(8) NOT NULL DEFAULT 'stock', flag VARCHAR(24) DEFAULT NULL,
  enabled TINYINT(1) NOT NULL DEFAULT 1, sort INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci", $done);

/* one-time seed of the current universe (idempotent — INSERT IGNORE keeps admin edits) */
$seed = [
  ['AAPL','Apple Inc.','Technology','stock',null], ['MSFT','Microsoft','Technology','stock',null],
  ['NVDA','NVIDIA','Semis','stock',null], ['GOOGL','Alphabet','Technology','stock',null],
  ['AMD','AMD','Semis','stock',null], ['ADBE','Adobe','Software','stock',null],
  ['CRM','Salesforce','Software','stock',null], ['ORCL','Oracle','Software','stock',null],
  ['QCOM','Qualcomm','Semis','stock',null], ['AVGO','Broadcom','Semis','stock',null],
  ['TXN','Texas Instruments','Semis','stock',null], ['MU','Micron','Semis','stock',null],
  ['AMAT','Applied Materials','Semis','stock',null], ['ASML','ASML','Semis','stock',null],
  ['CSCO','Cisco','Networking','stock',null], ['NOW','ServiceNow','Software','stock',null],
  ['PLTR','Palantir','Software','stock',null], ['SHOP','Shopify','E-commerce','stock',null],
  ['JNJ','Johnson & Johnson','Healthcare','stock',null], ['PFE','Pfizer','Healthcare','stock',null],
  ['MRK','Merck','Healthcare','stock',null], ['ABBV','AbbVie','Healthcare','stock',null],
  ['LLY','Eli Lilly','Healthcare','stock',null], ['TMO','Thermo Fisher','Healthcare','stock',null],
  ['ISRG','Intuitive Surgical','Healthcare','stock',null], ['MDT','Medtronic','Healthcare','stock',null],
  ['AMGN','Amgen','Healthcare','stock',null], ['PG','Procter & Gamble','Consumer','stock',null],
  ['COST','Costco','Retail','stock',null], ['WMT','Walmart','Retail','stock',null],
  ['NKE','Nike','Consumer','stock',null], ['HD','Home Depot','Retail','stock',null],
  ['CAT','Caterpillar','Industrials','stock',null], ['DE','Deere & Co.','Industrials','stock',null],
  ['GE','GE Aerospace','Industrials','stock',null], ['UNP','Union Pacific','Industrials','stock',null],
  ['SBUX','Starbucks','Consumer','stock','Zoya'], ['MCD',"McDonald's",'Consumer','stock','Musaffa'],
  ['KO','Coca-Cola','Beverages','stock','Zoya'], ['XOM','Exxon Mobil','Energy','stock','Yaqeen'],
  ['LMT','Lockheed Martin','Defense','stock','Zoya'], ['TSLA','Tesla','Automotive','stock','Musaffa'],
  ['JPM','JPMorgan','Banking','stock','haram'], ['BAC','Bank of America','Banking','stock','haram'],
  ['BTC','Bitcoin','Crypto','crypto',null], ['ETH','Ethereum','Crypto','crypto','PIF'],
  ['ADA','Cardano','Crypto','crypto',null], ['SOL','Solana','Crypto','crypto','Sharlife'],
  ['DOT','Polkadot','Crypto','crypto',null], ['LINK','Chainlink','Crypto','crypto',null],
  ['MATIC','Polygon','Crypto','crypto',null], ['LTC','Litecoin','Crypto','crypto',null],
  ['AVAX','Avalanche','Crypto','crypto','PIF'], ['ALGO','Algorand','Crypto','crypto',null],
  ['XLM','Stellar','Crypto','crypto',null], ['ATOM','Cosmos','Crypto','crypto','Sharlife'],
  ['BNB','BNB','Crypto','crypto','Musaffa'], ['AAVE','Aave','Crypto','crypto','haram'],
  ['MKR','Maker','Crypto','crypto','haram'],
];
try {
  $ins = $pdo->prepare('INSERT IGNORE INTO assets (symbol,name,sector,cls,flag,sort) VALUES (?,?,?,?,?,?)');
  $n = 0; foreach ($seed as $i => $a) { $ins->execute([$a[0],$a[1],$a[2],$a[3],$a[4],$i]); $n += $ins->rowCount(); }
  $done[] = "OK   assets seed ($n new, " . (count($seed) - $n) . " already there)";
} catch (Throwable $e) { $done[] = "FAIL assets seed: " . $e->getMessage(); }

$out = "HalalPulse migration\n====================\n" . implode("\n", $done) . "\n\nDone.\n";
echo $out;
