<?php
/* Public: the shared AI analysis for every asset (verdict, score, levels, term).
   The app merges this into its picks. No auth, no quota — just reads the cache. */
require_once __DIR__ . '/_auth.php';   // for send_cors() + db()
send_cors();
$pdo = db();
$rows = $pdo->query('SELECT symbol, data, UNIX_TIMESTAMP(updated_at) * 1000 AS at FROM ai_analysis')->fetchAll();
$map = [];
foreach ($rows as $r) {
  $d = json_decode($r['data'], true);
  if (!$d) continue;
  $d['updatedAt'] = (int)$r['at'];
  $map[$r['symbol']] = $d;
}
echo json_encode(['picks' => $map, 'count' => count($map)]);
