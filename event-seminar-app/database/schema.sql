-- ============================================================
-- Seminar Hub — skema database MySQL (referensi manual)
-- Padanan SQL dari prisma/schema.prisma.
-- Cara termudah: cukup jalankan `npx prisma migrate dev`
-- ============================================================

CREATE DATABASE IF NOT EXISTS db_event_seminar
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_event_seminar;

CREATE TABLE IF NOT EXISTS users (
  id            VARCHAR(191) NOT NULL,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(190) NOT NULL,
  passwordHash  VARCHAR(255) NOT NULL,
  role          ENUM('PESERTA', 'ADMIN') NOT NULL DEFAULT 'PESERTA',
  createdAt     DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updatedAt     DATETIME(3) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY users_email_key (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS events (
  id          VARCHAR(191) NOT NULL,
  slug        VARCHAR(190) NOT NULL,
  title       VARCHAR(190) NOT NULL,
  description TEXT NOT NULL,
  speaker     VARCHAR(120) NOT NULL,
  location    VARCHAR(190) NOT NULL,
  startsAt    DATETIME(3) NOT NULL,
  endsAt      DATETIME(3) NOT NULL,
  capacity    INT NOT NULL,
  price       INT NOT NULL DEFAULT 0,
  status      ENUM('UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED')
              NOT NULL DEFAULT 'UPCOMING',
  posterUrl   VARCHAR(255) NULL,
  createdBy   VARCHAR(191) NULL,
  createdAt   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updatedAt   DATETIME(3) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY events_slug_key (slug),
  KEY events_status_idx (status),
  KEY events_startsAt_idx (startsAt),
  KEY events_createdBy_idx (createdBy),
  CONSTRAINT events_createdBy_fkey FOREIGN KEY (createdBy)
    REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registrations (
  id           VARCHAR(191) NOT NULL,
  userId       VARCHAR(191) NOT NULL,
  eventId      VARCHAR(191) NOT NULL,
  ticketCode   VARCHAR(32) NOT NULL,
  status       ENUM('CONFIRMED', 'CANCELLED', 'ATTENDED')
               NOT NULL DEFAULT 'CONFIRMED',
  registeredAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  attendedAt   DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY registrations_ticketCode_key (ticketCode),
  UNIQUE KEY registrations_userId_eventId_key (userId, eventId),
  KEY registrations_eventId_idx (eventId),
  CONSTRAINT registrations_userId_fkey FOREIGN KEY (userId)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT registrations_eventId_fkey FOREIGN KEY (eventId)
    REFERENCES events (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
