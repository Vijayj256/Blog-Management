CREATE DATABASE IF NOT EXISTS blog_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE blog_management;

CREATE TABLE IF NOT EXISTS posts (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  title         VARCHAR(200)  NOT NULL,
  description   TEXT          NOT NULL,
  image         VARCHAR(255)  NOT NULL COMMENT 'File name stored in backend/uploads',
  publish_date  DATE          NOT NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_posts_publish_date (publish_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
