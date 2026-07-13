-- HalalPulse admin panel — extra tables. Safe to run more than once.

-- suspend/ban flag on users
ALTER TABLE users ADD COLUMN IF NOT EXISTS banned TINYINT(1) NOT NULL DEFAULT 0;

-- live, admin-editable settings (trial stocks, hidden assets, announcement, etc.)
CREATE TABLE IF NOT EXISTS app_settings (
  k VARCHAR(64) PRIMARY KEY,
  v LONGTEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- payment history (filled by verify_checkout / stripe webhook going forward)
CREATE TABLE IF NOT EXISTS payments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  uid VARCHAR(128),
  email VARCHAR(255),
  plan VARCHAR(16),
  amount DECIMAL(10,2) DEFAULT 0,
  currency VARCHAR(8) DEFAULT 'usd',
  stripe_session VARCHAR(80),
  stripe_sub VARCHAR(80),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY (uid), KEY (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- lightweight activity + error log
CREATE TABLE IF NOT EXISTS app_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  level VARCHAR(10) DEFAULT 'info',
  event VARCHAR(40),
  uid VARCHAR(128),
  detail TEXT,
  KEY (ts), KEY (level), KEY (event)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
