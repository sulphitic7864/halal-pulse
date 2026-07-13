-- AI analysis cache (shared across users; one row per symbol)
USE halalpulse;

CREATE TABLE IF NOT EXISTS ai_analysis (
  symbol     VARCHAR(20) PRIMARY KEY,
  data       LONGTEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
