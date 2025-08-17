"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeLeaves = initializeLeaves;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
const dbPath = path_1.default.join(__dirname, '../../data/gestion_conge.db');
const db = new sqlite3_1.default.Database(dbPath);
async function initializeLeaves() {
    return new Promise((resolve, reject) => {
        console.log('🔧 Initialisation des congés d\'exemple...');
        // Vérifier si des congés existent déjà
        db.get("SELECT COUNT(*) as count FROM leaves", (err, row) => {
            if (err) {
                console.error('Erreur lors de la vérification des congés:', err);
                reject(err);
                return;
            }
            if (row && row.count > 0) {
                console.log('✅ Des congés existent déjà, pas d\'initialisation nécessaire');
                resolve();
                return;
            }
            // Créer des congés d'exemple
            const leaves = [
                {
                    userId: 1, // admin@example.com
                    type: 'annual',
                    startDate: '2021-01-02',
                    endDate: '2021-04-08',
                    totalDays: 3,
                    status: 'pending',
                    reason: 'Congé annuel'
                },
                {
                    userId: 2, // manager@example.com
                    type: 'annual',
                    startDate: '2020-09-08',
                    endDate: '2021-09-15',
                    totalDays: 2,
                    status: 'approved',
                    reason: 'Congé annuel',
                    managerComment: 'Congé accepté'
                },
                {
                    userId: 2, // manager@example.com
                    type: 'annual',
                    startDate: '2020-09-08',
                    endDate: '2021-09-14',
                    totalDays: 2,
                    status: 'approved',
                    reason: 'Congé annuel',
                    managerComment: 'Congé accepté'
                },
                {
                    userId: 2, // manager@example.com
                    type: 'annual',
                    startDate: '2020-09-08',
                    endDate: '2021-09-14',
                    totalDays: 2,
                    status: 'pending',
                    reason: 'Congé annuel'
                },
                {
                    userId: 2, // manager@example.com
                    type: 'annual',
                    startDate: '2020-09-08',
                    endDate: '2021-09-14',
                    totalDays: 1,
                    status: 'rejected',
                    reason: 'Congé annuel',
                    managerComment: 'Congé refusé'
                },
                {
                    userId: 2, // manager@example.com
                    type: 'annual',
                    startDate: '2020-09-08',
                    endDate: '2021-09-23',
                    totalDays: 2,
                    status: 'approved',
                    reason: 'Congé annuel',
                    managerComment: 'Congé accepté'
                },
                {
                    userId: 1, // admin@example.com
                    type: 'annual',
                    startDate: '2021-01-02',
                    endDate: '2021-09-25',
                    totalDays: 7,
                    status: 'approved',
                    reason: 'Congé annuel',
                    managerComment: 'Congé accepté'
                },
                {
                    userId: 2, // manager@example.com
                    type: 'annual',
                    startDate: '2020-09-08',
                    endDate: '2021-09-20',
                    totalDays: 5,
                    status: 'approved',
                    reason: 'Congé annuel',
                    managerComment: 'Congé accepté'
                },
                {
                    userId: 3, // employe@example.com
                    type: 'annual',
                    startDate: '2021-07-13',
                    endDate: '2021-09-18',
                    totalDays: 4,
                    status: 'approved',
                    reason: 'Congé annuel',
                    managerComment: 'Congé accepté'
                },
                {
                    userId: 1, // admin@example.com
                    type: 'annual',
                    startDate: '2021-01-02',
                    endDate: '2021-09-23',
                    totalDays: 3,
                    status: 'approved',
                    reason: 'Congé annuel',
                    managerComment: 'Congé accepté'
                }
            ];
            let completed = 0;
            const total = leaves.length;
            leaves.forEach((leave, index) => {
                const sql = `
          INSERT INTO leaves (userId, type, startDate, endDate, totalDays, status, reason, managerComment)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
                db.run(sql, [
                    leave.userId,
                    leave.type,
                    leave.startDate,
                    leave.endDate,
                    leave.totalDays,
                    leave.status,
                    leave.reason,
                    leave.managerComment || null
                ], function (err) {
                    if (err) {
                        console.error(`❌ Erreur lors de la création du congé ${index + 1}:`, err);
                    }
                    else {
                        console.log(`✅ Congé ${index + 1} créé avec l'ID: ${this.lastID}`);
                    }
                    completed++;
                    if (completed === total) {
                        console.log('🎉 Tous les congés d\'exemple ont été créés avec succès !');
                        resolve();
                    }
                });
            });
        });
    });
}
//# sourceMappingURL=initLeaves.js.map