-- Subscriptions + analysis rate-limiting
USE halalpulse;

CREATE TABLE IF NOT EXISTS subscriptions (
  uid                    VARCHAR(128) PRIMARY KEY,
  tier                   VARCHAR(16)  NOT NULL DEFAULT 'free',   -- free | plan1 | plan2 | plan3
  status                 VARCHAR(20)  NOT NULL DEFAULT 'inactive', -- inactive | active | canceled | past_due
  stripe_customer_id     VARCHAR(64),
  stripe_subscription_id VARCHAR(64),
  current_period_end     BIGINT DEFAULT 0,
  updated_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sub_user FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS analysis_usage (
  uid       VARCHAR(128) PRIMARY KEY,
  usage_day DATE,
  used      INT DEFAULT 0,
  CONSTRAINT fk_usage_user FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);
