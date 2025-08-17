"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDatabase = initializeDatabase;
exports.runQuery = runQuery;
exports.getQuery = getQuery;
exports.allQuery = allQuery;
exports.closeDatabase = closeDatabase;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
const initUsers_1 = require("./initUsers");
const initLeaves_1 = require("./initLeaves");
const dbPath = path_1.default.join(__dirname, '../../data/gestion_conge.db');
const db = new sqlite3_1.default.Database(dbPath);
async function initializeDatabase() {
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
                        await (0, initUsers_1.initializeUsers)();
                        await (0, initLeaves_1.initializeLeaves)(); // Initialiser les congés d'exemple
                    }
                    catch (error) {
                        console.error('Erreur lors de l\'initialisation des utilisateurs ou congés:', error);
                    }
                }
                resolve();
            });
        });
    });
}
function runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err)
                reject(err);
            else
                resolve({ id: this.lastID, changes: this.changes });
        });
    });
}
function getQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err)
                reject(err);
            else
                resolve(row);
        });
    });
}
function allQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err)
                reject(err);
            else
                resolve(rows);
        });
    });
}
function closeDatabase() {
    db.close();
}
//# sourceMappingURL=database.js.map