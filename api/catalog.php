<?php
/* Public: the master catalog of investable assets (stocks + crypto).
   Replaces the old hardcoded BASE list in the frontend. No auth — just reads the table. */
require_once __DIR__ . '/_auth.php';   // for send_cors() + db()
send_cors();
$pdo = db();

$assets = [];
try {
  $rows = $pdo->query('SELECT symbol,name,sector,cls,flag FROM assets WHERE enabled=1 ORDER BY sort, symbol')->fetchAll();
  foreach ($rows as $r) {
    $assets[] = [
      't'      => $r['symbol'],
      'name'   => $r['name'],
      'sector' => $r['sector'] ?: ($r['cls'] === 'crypto' ? 'Crypto' : ''),
      'cls'    => $r['cls'] === 'crypto' ? 'crypto' : 'stock',
      'flag'   => $r['flag'],
    ];
  }
} catch (Throwable $e) {
  // table missing -> tell the client to run migrate.php rather than 500 silently
  http_response_code(200);
  echo json_encode(['assets' => [], 'error' => 'assets table missing — run migrate.php']);
  exit;
}

echo json_encode(['assets' => $assets, 'count' => count($assets)]);
