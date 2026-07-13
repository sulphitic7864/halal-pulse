<?php
/* Live settings + activity log helpers. Backed by app_settings / app_log tables.
   All functions fail soft: if the tables don't exist yet, they return defaults
   and never break the request. */
require_once __DIR__ . '/db.php';

/* read a JSON setting; returns $default if missing or on any error */
function hp_setting($key, $default = null) {
  try {
    $st = db()->prepare('SELECT v FROM app_settings WHERE k=?');
    $st->execute([$key]);
    $row = $st->fetch();
    if (!$row || $row['v'] === null) return $default;
    $val = json_decode($row['v'], true);
    return $val === null ? $default : $val;
  } catch (Throwable $e) { return $default; }
}

/* write a JSON setting */
function hp_set_setting($key, $value) {
  try {
    db()->prepare('INSERT INTO app_settings (k,v) VALUES (?,?)
                   ON DUPLICATE KEY UPDATE v=VALUES(v)')
        ->execute([$key, json_encode($value)]);
    return true;
  } catch (Throwable $e) { return false; }
}

/* append a log line; never throws */
function hp_log($event, $detail = '', $uid = null, $level = 'info') {
  try {
    db()->prepare('INSERT INTO app_log (level,event,uid,detail) VALUES (?,?,?,?)')
        ->execute([$level, substr($event, 0, 40), $uid, is_string($detail) ? substr($detail, 0, 500) : substr(json_encode($detail), 0, 500)]);
  } catch (Throwable $e) { /* logging must never break the app */ }
}
