-- OrderFlow — Users (login accounts)
-- Run against the HotelABC database created by db/schema.sql (adds to it, does not touch existing tables).

USE HotelABC;
GO

IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
GO

CREATE TABLE dbo.Users (
    id           NVARCHAR(20) PRIMARY KEY,
    username     NVARCHAR(50) NOT NULL UNIQUE,
    passwordHash NVARCHAR(200) NOT NULL,
    role         NVARCHAR(20) NOT NULL CHECK (role IN ('admin', 'waiter')),
    displayName  NVARCHAR(100) NOT NULL
);
GO

-- Seed accounts — passwords are bcrypt hashes, generated with bcryptjs (cost factor 10).
-- admin   / admin123
-- raj     / waiter123
INSERT INTO dbo.Users (id, username, passwordHash, role, displayName) VALUES
    ('u1', 'admin', '$2b$10$Fy.FNMilF4Ind4ntcidrb.6b63RRagMLfLpTG4Mky4/jUlQymrnFG', 'admin',  'Admin'),
    ('u2', 'raj',   '$2b$10$BmatxYyfUOCuGKt5reJ.9OIx06k5jgxS2bvFmqC/PaWh2ulFZkBBy', 'waiter', 'Waiter Raj');
GO
