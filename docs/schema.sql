-- ডেটাবেজ তৈরি ও সিলেক্ট করা
CREATE DATABASE IF NOT EXISTS su_library;
USE su_library;

-- ১. ডিপার্টমেন্ট টেবিল
CREATE TABLE IF NOT EXISTS departments (
    dept_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    short_code VARCHAR(20) NOT NULL UNIQUE
);

-- ২. ইউজার টেবিল
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    institutional_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    dept_id INT,
    role ENUM('Student', 'Faculty', 'Admin') DEFAULT 'Student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dept_id) REFERENCES departments(dept_id) ON DELETE SET NULL
);

-- Sonargaon University-এর প্রাথমিক ডিপার্টমেন্ট ডেটা
INSERT INTO departments (name, short_code) VALUES 
('Computer Science & Engineering', 'CSE'),
('Electrical & Electronic Engineering', 'EEE'),
('Civil Engineering', 'CE'),
('Mechanical Engineering', 'ME'),
('Textile Engineering', 'TE'),
('Business Administration', 'BBA'),
('Law', 'LAW');