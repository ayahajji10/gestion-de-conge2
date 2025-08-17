import sqlite3 from 'sqlite3';
import path from 'path';
import { initializeUsers } from './initUsers';
import { initializeLeaves } from './initLeaves';

const dbPath = path.join(__dirname, '../../data/gestion_conge.db');
const db = new sqlite3.Database(dbPath);

export async function initializeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Table des utilisateurs
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          firstName TEXT NOT NULL,
          lastName TEXT NOT NULL,
          type TEXT NOT NULL DEFAULT 'employee',
          status TEXT NOT NULL DEFAULT 'active',
          department TEXT,
          position TEXT,
          managerId INTEGER,
          annualLeaveQuota INTEGER DEFAULT 25,
          remainingLeaveDays INTEGER DEFAULT 25,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (managerId) REFERENCES users (id)
        )
      `);

      // Table des congés
      db.run(`
        CREATE TABLE IF NOT EXISTS leaves (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          type TEXT NOT NULL,
          startDate TEXT NOT NULL,
          endDate TEXT NOT NULL,
          totalDays INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          reason TEXT,
          managerComment TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users (id)
        )
      `);

      // Table des notifications
      db.run(`
        CREATE TABLE IF NOT EXISTS notifications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          type TEXT NOT NULL DEFAULT 'info',
          read BOOLEAN DEFAULT FALSE,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users (id)
        )
      `);

      // Créer un utilisateur admin par défaut
      db.get("SELECT id FROM users WHERE email = 'admin@gestion-conge.com'", (err, row) => {
        if (!row) {
          const bcrypt = require('bcryptjs');
          const hashedPassword = bcrypt.hashSync('admin123', 10);
          db.run(`
            INSERT INTO users (email, password, firstName, lastName, type, status, annualLeaveQuota, remainingLeaveDays)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `, ['admin@gestion-conge.com', hashedPassword, 'Admin', 'System', 'admin', 'active', 30, 30]);
          console.log('👤 Utilisateur admin créé avec succès');
        }
      });

      // Initialiser les nouveaux utilisateurs
      db.run("SELECT 1", [], async (err) => {
        if (!err) {
          try {
            await initializeUsers();
            await initializeLeaves(); // Initialiser les congés d'exemple
          } catch (error) {
            console.error('Erreur lors de l\'initialisation des utilisateurs ou congés:', error);
          }
        }
        resolve();
      });
    });
  });
}

export function runQuery(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

export function getQuery(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export function allQuery(sql: string, params: any[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function closeDatabase(): void {
  db.close();
} 