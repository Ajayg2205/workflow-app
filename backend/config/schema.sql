-- ============================================================
-- Role-Based Approval & Workflow Management System
-- MySQL Schema + Seed Data
-- ============================================================

CREATE DATABASE IF NOT EXISTS workflow_db;
USE workflow_db;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('User', 'Manager', 'Admin') NOT NULL DEFAULT 'User',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- ============================================================
-- TABLE: requests
-- ============================================================
CREATE TABLE IF NOT EXISTS requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category ENUM('Hardware', 'Software', 'HR', 'Finance', 'Operations', 'Other') NOT NULL,
  priority ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL DEFAULT 'Medium',
  status ENUM('Submitted', 'Approved', 'Rejected', 'Needs Clarification', 'Closed', 'Reopened') NOT NULL DEFAULT 'Submitted',
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_category (category),
  INDEX idx_created_at (created_at)
);

-- ============================================================
-- TABLE: request_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS request_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  old_status VARCHAR(50),
  new_status VARCHAR(50) NOT NULL,
  changed_by INT NOT NULL,
  role ENUM('User', 'Manager', 'Admin') NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE,
  FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_request_id (request_id),
  INDEX idx_changed_by (changed_by)
);

-- ============================================================
-- SEED DATA
-- Passwords (bcrypt hash of "password123"):
-- ============================================================
INSERT INTO users (name, email, password, role) VALUES
('Alice Johnson', 'user@example.com',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'User'),
('Bob Manager',  'manager@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Manager'),
('Carol Admin',  'admin@example.com',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin'),
('David User',   'david@example.com',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'User'),
('Eve Manager',  'eve@example.com',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Manager');

INSERT INTO requests (title, description, category, priority, status, user_id) VALUES
('Laptop Purchase',        'Need a MacBook Pro for development work',          'Hardware',   'High',     'Submitted',           1),
('VS Code License',        'Requesting VS Code Pro license for the team',      'Software',   'Medium',   'Approved',            1),
('Office Chair',           'Ergonomic chair for remote work setup',            'Hardware',   'Low',      'Needs Clarification', 4),
('AWS Cloud Credits',      'Need $500 in AWS credits for staging environment', 'Finance',    'Critical', 'Rejected',            4),
('Slack Premium',          'Upgrade team Slack to Business+ plan',             'Software',   'Medium',   'Closed',              1),
('Team Building Budget',   'Q4 team building event budget request',            'HR',         'Low',      'Submitted',           4),
('Server Upgrade',         'Production server RAM upgrade from 16GB to 64GB',  'Hardware',   'High',     'Submitted',           1),
('Security Audit Tool',    'Licensing for Snyk security scanning platform',    'Software',   'High',     'Approved',            4);

INSERT INTO request_logs (request_id, old_status, new_status, changed_by, role, comment) VALUES
(2, 'Submitted', 'Approved',            2, 'Manager', 'Approved - valid software request'),
(3, 'Submitted', 'Needs Clarification', 2, 'Manager', 'Please specify exact model and budget'),
(4, 'Submitted', 'Rejected',            2, 'Manager', 'Exceeds current budget allocation'),
(5, 'Submitted', 'Approved',            2, 'Manager', 'Approved for Q3'),
(5, 'Approved',  'Closed',              3, 'Admin',   'Purchase completed and delivered'),
(8, 'Submitted', 'Approved',            5, 'Manager', 'Security tools are a priority');
