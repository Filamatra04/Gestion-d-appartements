-- ============================================================
--  ImmoGest – Script SQL complet
--  Base de données : gestion_appartements
-- ============================================================

CREATE DATABASE IF NOT EXISTS gestion_appartements
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestion_appartements;

-- ── Table utilisateurs ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS utilisateurs (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(100) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  nom        VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Table appartements ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS appartements (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  numApp     VARCHAR(50)     NOT NULL UNIQUE,
  design     VARCHAR(255)    NOT NULL,
  loyer      DECIMAL(12,2)   NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Données de démonstration – utilisateurs ──────────────────
-- Mot de passe pour les deux comptes : password
-- (généré avec password_hash('password', PASSWORD_DEFAULT))
INSERT INTO utilisateurs (username, password, nom) VALUES
('admin',        '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrateur'),
('gestionnaire', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Gestionnaire Principal');

-- Pour créer un compte avec le mot de passe "admin123", exécutez en PHP :
-- echo password_hash('admin123', PASSWORD_DEFAULT);
-- puis insérez manuellement.

-- ── Données de démonstration – appartements ──────────────────
INSERT INTO appartements (numApp, design, loyer) VALUES
('APT-001', 'Studio Centre-Ville',         750.00),
('APT-002', 'F2 Quartier Nord',           1200.00),
('APT-003', 'F3 Résidence du Parc',       1850.00),
('APT-004', 'Duplex Luxe Vue Mer',        6500.00),
('APT-005', 'Studio Étudiant Meublé',      450.00),
('APT-006', 'F4 Résidence Familiale',     2300.00),
('APT-007', 'Penthouse Prestige',         9800.00),
('APT-008', 'F2 Quartier Sud',             980.00),
('APT-009', 'Loft Industriel Rénové',     3200.00),
('APT-010', 'Studio Meublé Proche Gare',   650.00),
('APT-011', 'F3 Résidence Soleil',        1650.00),
('APT-012', 'Villa Piscine Privée',      12000.00);
