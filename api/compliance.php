<?php
/* Public reference: real Sharia rulings per asset from Musaffa, Zoya & Yaqeen.
   No auth — this is reference data the app applies client-side. */
require_once __DIR__ . '/_auth.php';   // for send_cors()
send_cors();
$data = require __DIR__ . '/compliance_data.php';
echo json_encode([
  'sources'   => ['Musaffa', 'Zoya', 'Yaqeen'],
  'rulings'   => $data,
  'updatedAt' => @filemtime(__DIR__ . '/compliance_data.php') * 1000,
]);
