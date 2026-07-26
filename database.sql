-- FINAL DATABASE SCHEMA FOR MOVIEMITRA (BMS CLONE)
CREATE DATABASE IF NOT EXISTS movie_booking;
USE movie_booking;

-- Clean up existing tables
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS seats;
DROP TABLE IF EXISTS shows;
DROP TABLE IF EXISTS theaters;
DROP TABLE IF EXISTS movies;
DROP TABLE IF EXISTS users;

-- 1. USERS TABLE
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user'
);

-- 2. CITIES TABLE
CREATE TABLE cities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

-- 3. MOVIES TABLE
CREATE TABLE movies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  duration INT,
  genre VARCHAR(100),
  poster_url VARCHAR(500)
);

-- 4. THEATERS TABLE (Linked to Cities)
CREATE TABLE theaters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  address VARCHAR(255),
  city_id INT,
  FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE
);

-- 4. SHOWS TABLE (Linked to Movies & Theaters)
CREATE TABLE shows (
  id INT AUTO_INCREMENT PRIMARY KEY,
  movie_id INT,
  theater_id INT,
  show_time DATETIME NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  screen VARCHAR(50),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  FOREIGN KEY (theater_id) REFERENCES theaters(id) ON DELETE CASCADE
);

-- 5. SEATS TABLE (Inventory)
CREATE TABLE seats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  show_id INT,
  seat_number VARCHAR(10),
  is_booked BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (show_id) REFERENCES shows(id) ON DELETE CASCADE
);

-- 6. BOOKINGS TABLE
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  show_id INT,
  seat_number VARCHAR(10),
  booking_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  amount DECIMAL(10, 2),
  booking_group_id VARCHAR(50),
  payment_gateway VARCHAR(50) DEFAULT 'Razorpay',
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (show_id) REFERENCES shows(id)
);

-- ==========================================
-- SAMPLE DATA (Cities: Bangalore, Mumbai, Pune)
-- ==========================================

-- INSERT CITIES
INSERT INTO cities (name) VALUES ('Bangalore'), ('Pune'), ('Mumbai'), ('Delhi');

-- INSERT THEATERS
INSERT INTO theaters (name, address, city_id) VALUES 
('PVR: Orion Mall', 'Dr Rajkumar Road, Rajajinagar', 1),
('INOX: Mantri Square', 'Malleshwaram', 1),
('Cinepolis: Seasons Mall', 'Magarpatta City, Hadapsar', 2),
('PVR: Phoenix Marketcity', 'Viman Nagar', 2),
('PVR: Juhu', 'Dynamix Mall, Juhu', 3),
('Cinepolis: Viviana Mall', 'Thane West', 3);

-- INSERT MOVIES
INSERT INTO movies (title, description, duration, genre, poster_url) VALUES 
('Patriot - (Malayalam)', 'An intense action thriller about sacrifice and duty.', 145, 'Action, Thriller', 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1000&auto=format&fit=crop'),
('Interstellar', 'A journey beyond space and time to save humanity.', 169, 'Sci-Fi, Adventure', 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop'),
('The Dark Knight', 'Batman faces his greatest challenge against the Joker.', 152, 'Action, Crime', 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=1000&auto=format&fit=crop'),
('Inception', 'A thief who steals corporate secrets through the use of dream-sharing technology.', 148, 'Sci-Fi, Action', 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=1000&auto=format&fit=crop');

-- INSERT ADMIN (Password: admin123)
-- Hash: $2b$10$EPfLpst7.68SeS.pE7Oqdu6I8I3m0.i3JvG/I5hWv6/2hF0o0.S66
INSERT INTO users (name, email, password, role) VALUES 
('Admin User', 'admin@moviemitra.com', '$2b$10$EPfLpst7.68SeS.pE7Oqdu6I8I3m0.i3JvG/I5hWv6/2hF0o0.S66', 'admin');

-- NOTE: SHOWS AND SEATS (208 seats per show) are automatically generated 
-- by clicking the "Seed Sample Data" button in the Admin Dashboard!
-- This ensures all 26x8 matrix seats are perfectly created.
