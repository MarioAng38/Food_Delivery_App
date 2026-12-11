-- Schema Food Delivery App, Etapa 10
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)
-- Adaptare: tasks -> comenzi, categorii -> restaurante,
-- prioritate (ENUM) -> payment_method, gata (BOOLEAN) -> delivered.

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS food_delivery_app
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE food_delivery_app;

DROP TABLE IF EXISTS comenzi;
DROP TABLE IF EXISTS restaurante;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE restaurante (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL UNIQUE
);

-- Valorile din ENUM sunt identice cu PAYMENT_METHODS din
-- backend/src/validation.js și frontend/src/constants.js
CREATE TABLE comenzi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  restaurant_id INT UNSIGNED NULL,
  name VARCHAR(100) NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  delivered BOOLEAN NOT NULL DEFAULT FALSE,
  payment_method ENUM('CARD_ONLINE', 'CASH_ON_DELIVERY', 'APPLE_PAY') NOT NULL DEFAULT 'CARD_ONLINE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comenzi_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_comenzi_restaurant
    FOREIGN KEY (restaurant_id) REFERENCES restaurante (id) ON DELETE SET NULL,
  INDEX idx_comenzi_user (user_id)
);

-- Date inițiale (aceleași comenzi ca în memoria serverului din Etapa 9)
INSERT INTO restaurante (nume) VALUES ('Pizza Napoli'), ('Sushi Zen'), ('Burger House');

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@fooddelivery.local',
   '$2b$10$mgcHzTnCJZfQgprVusfwVu3.fnTwWoa/YPLlru1EwLO2zj6LAG2Qq'),
  (2, 'Bogdan Demo', 'bogdan@fooddelivery.local',
   '$2b$10$mgcHzTnCJZfQgprVusfwVu3.fnTwWoa/YPLlru1EwLO2zj6LAG2Qq');

-- Comenzi diferite pentru fiecare utilizator, ca separarea datelor să se vadă
INSERT INTO comenzi (user_id, restaurant_id, name, quantity, delivered, payment_method) VALUES
  (1, 1, 'Pizza Margherita', 2, FALSE, 'CARD_ONLINE'),
  (1, 2, 'Sushi Platter (24 pcs)', 1, TRUE, 'CASH_ON_DELIVERY'),
  (1, 3, 'Double Cheeseburger + Fries', 1, FALSE, 'APPLE_PAY'),
  (2, 3, 'Chicken Wrap Combo', 3, FALSE, 'CASH_ON_DELIVERY'),
  (2, 2, 'Vegetarian Ramen', 1, TRUE, 'CARD_ONLINE'),
  (2, NULL, 'Comandă fără restaurant', 1, FALSE, 'CARD_ONLINE');
