"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeUsers = initializeUsers;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = require("./database");
async function initializeUsers() {
    try {
        console.log('🔧 Initialisation des utilisateurs...');
        // Vérifier et créer l'admin
        const adminExists = await (0, database_1.getQuery)("SELECT id FROM users WHERE email = 'admin@example.com'");
        if (!adminExists) {
            const hashedPassword = await bcryptjs_1.default.hash('admin123', 10);
            await (0, database_1.runQuery)(`
        INSERT INTO users (email, password, firstName, lastName, type, status, annualLeaveQuota, remainingLeaveDays, department, position)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, ['admin@example.com', hashedPassword, 'Admin', 'System', 'admin', 'active', 30, 30, 'IT', 'Administrateur']);
            console.log('✅ Utilisateur admin créé');
        }
        // Vérifier et créer le manager
        const managerExists = await (0, database_1.getQuery)("SELECT id FROM users WHERE email = 'manager@example.com'");
        if (!managerExists) {
            const hashedPassword = await bcryptjs_1.default.hash('manager123', 10);
            await (0, database_1.runQuery)(`
        INSERT INTO users (email, password, firstName, lastName, type, status, annualLeaveQuota, remainingLeaveDays, department, position)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, ['manager@example.com', hashedPassword, 'Manager', 'Department', 'manager', 'active', 25, 25, 'RH', 'Manager']);
            console.log('✅ Utilisateur manager créé');
        }
        // Vérifier et créer l'employé
        const employeeExists = await (0, database_1.getQuery)("SELECT id FROM users WHERE email = 'employe@example.com'");
        if (!employeeExists) {
            const hashedPassword = await bcryptjs_1.default.hash('employe123', 10);
            await (0, database_1.runQuery)(`
        INSERT INTO users (email, password, firstName, lastName, type, status, annualLeaveQuota, remainingLeaveDays, department, position)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, ['employe@example.com', hashedPassword, 'Employe', 'Test', 'employee', 'active', 25, 25, 'IT', 'Développeur']);
            console.log('✅ Utilisateur employé créé');
        }
        // Vérifier et créer l'utilisateur RH
        const rhExists = await (0, database_1.getQuery)("SELECT id FROM users WHERE email = 'rh@example.com'");
        if (!rhExists) {
            const hashedPassword = await bcryptjs_1.default.hash('rh123', 10);
            await (0, database_1.runQuery)(`
        INSERT INTO users (email, password, firstName, lastName, type, status, annualLeaveQuota, remainingLeaveDays, department, position)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, ['rh@example.com', hashedPassword, 'RH', 'Manager', 'rh', 'active', 25, 25, 'RH', 'Responsable RH']);
            console.log('✅ Utilisateur RH créé');
        }
        console.log('🎉 Tous les utilisateurs ont été initialisés avec succès !');
    }
    catch (error) {
        console.error('❌ Erreur lors de l\'initialisation des utilisateurs:', error);
    }
}
//# sourceMappingURL=initUsers.js.map