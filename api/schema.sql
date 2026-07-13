-- HalalPulse database schema (MariaDB / MySQL)
-- Firebase owns identity; MySQL stores app data keyed by the Firebase uid.

CREATE DATABASE IF NOT EXISTS halalpulse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE halalpulse;

CREATE TABLE IF NOT EXISTS users (
  uid        VARCHAR(128) PRIMARY KEY,
  email      VARCHAR(255),
  name       VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profiles (
  uid        VARCHAR(128) PRIMARY KEY,
  risk       VARCHAR(20)  DEFAULT NULL,
  funds      DECIMAL(18,2) DEFAULT 0,
  realized   DECIMAL(18,2) DEFAULT 0,
  onboarded  TINYINT(1)   DEFAULT 0,
  theme      VARCHAR(10)  DEFAULT 'dark',
  lang       VARCHAR(5)   DEFAULT 'en',
  currency   VARCHAR(5)   DEFAULT 'USD',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_user FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS investments (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  uid        VARCHAR(128) NOT NULL,
  symbol     VARCHAR(20)  NOT NULL,
  name       VARCHAR(255),
  cls        VARCHAR(10),
  term       VARCHAR(10),
  amount     DECIMAL(18,4) NOT NULL,
  base       DECIMAL(18,6),
  entry      DECIMAL(18,6),
  sl         DECIMAL(18,6),
  target     DECIMAL(18,6),
  external   TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_inv_uid (uid),
  CONSTRAINT fk_inv_user FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS history (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  uid        VARCHAR(128) NOT NULL,
  symbol     VARCHAR(20)  NOT NULL,
  name       VARCHAR(255),
  cls        VARCHAR(10),
  term       VARCHAR(10),
  amount     DECIMAL(18,4),
  entry      DECIMAL(18,6),
  sell_price DECIMAL(18,6),
  value      DECIMAL(18,4),
  pl         DECIMAL(18,4),
  sold_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_hist_uid (uid),
  CONSTRAINT fk_hist_user FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS watchlist (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  uid        VARCHAR(128) NOT NULL,
  symbol     VARCHAR(20)  NOT NULL,
  snapshot   LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_uid_symbol (uid, symbol),
  INDEX idx_watch_uid (uid),
  CONSTRAINT fk_watch_user FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);
