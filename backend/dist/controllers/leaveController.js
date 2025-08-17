"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateLeaveValidation = exports.validateCreateLeave = exports.deleteLeave = exports.validateLeave = exports.getLeaveById = exports.getAllLeaves = exports.createLeave = void 0;
const express_validator_1 = require("express-validator");
const database_1 = require("../utils/database");
const errorHandler_1 = require("../middleware/errorHandler");
// Fonction pour calculer les jours ouvrables entre deux dates
function calculateWorkingDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    let workingDays = 0;
    const current = new Date(start);
    while (current <= end) {
        const dayOfWeek = current.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) { // 0 = Dimanche, 6 = Samedi
            workingDays++;
        }
        current.setDate(current.getDate() + 1);
    }
    return workingDays;
}
const createLeave = async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next((0, errorHandler_1.createError)('Données invalides', 400));
        }
        const { type, startDate, endDate, reason } = req.body;
        const userId = req.user.id;
        // Vérifier que la date de fin est après la date de début
        if (new Date(endDate) <= new Date(startDate)) {
            return next((0, errorHandler_1.createError)('La date de fin doit être après la date de début', 400));
        }
        // Calculer le nombre de jours ouvrables
        const totalDays = calculateWorkingDays(startDate, endDate);
        // Vérifier le solde de congés de l'utilisateur
        const user = await (0, database_1.getQuery)('SELECT annualLeaveQuota, remainingLeaveDays FROM users WHERE id = ?', [userId]);
        if (totalDays > user.remainingLeaveDays) {
            return next((0, errorHandler_1.createError)('Solde de congés insuffisant', 400));
        }
        // Créer la demande de congé
        const result = await (0, database_1.runQuery)('INSERT INTO leaves (userId, type, startDate, endDate, totalDays, reason) VALUES (?, ?, ?, ?, ?, ?)', [userId, type, startDate, endDate, totalDays, reason]);
        const newLeave = await (0, database_1.getQuery)('SELECT * FROM leaves WHERE id = ?', [result.id]);
        res.status(201).json({
            success: true,
            data: newLeave,
            message: 'Demande de congé créée avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createLeave = createLeave;
const getAllLeaves = async (req, res, next) => {
    try {
        const { status, userId, type, dateDebut, dateFin } = req.query;
        let sql = `
      SELECT l.*, u.firstName, u.lastName, u.email, u.type as userType, u.department
      FROM leaves l
      JOIN users u ON l.userId = u.id
      WHERE 1=1
    `;
        const params = [];
        if (status) {
            sql += ' AND l.status = ?';
            params.push(status);
        }
        if (userId) {
            sql += ' AND l.userId = ?';
            params.push(userId);
        }
        if (type) {
            sql += ' AND l.type = ?';
            params.push(type);
        }
        if (dateDebut) {
            sql += ' AND l.startDate >= ?';
            params.push(dateDebut);
        }
        if (dateFin) {
            sql += ' AND l.endDate <= ?';
            params.push(dateFin);
        }
        sql += ' ORDER BY l.createdAt DESC';
        const leaves = await (0, database_1.allQuery)(sql, params);
        res.json({
            success: true,
            data: leaves,
            message: 'Congés récupérés avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAllLeaves = getAllLeaves;
const getLeaveById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const leave = await (0, database_1.getQuery)(`
      SELECT l.*, u.firstName, u.lastName, u.email, u.type as userType, u.department
      FROM leaves l
      JOIN users u ON l.userId = u.id
      WHERE l.id = ?
    `, [id]);
        if (!leave) {
            return next((0, errorHandler_1.createError)('Congé non trouvé', 404));
        }
        res.json({
            success: true,
            data: leave,
            message: 'Congé récupéré avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getLeaveById = getLeaveById;
const validateLeave = async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next((0, errorHandler_1.createError)('Données invalides', 400));
        }
        const { id } = req.params;
        const { status, comment } = req.body;
        // Vérifier si le congé existe
        const leave = await (0, database_1.getQuery)('SELECT * FROM leaves WHERE id = ?', [id]);
        if (!leave) {
            return next((0, errorHandler_1.createError)('Congé non trouvé', 404));
        }
        // Mettre à jour le statut du congé
        await (0, database_1.runQuery)('UPDATE leaves SET status = ?, managerComment = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [status, comment, id]);
        // Si le congé est approuvé, mettre à jour le solde de l'utilisateur
        if (status === 'approved') {
            await (0, database_1.runQuery)('UPDATE users SET remainingLeaveDays = remainingLeaveDays - ? WHERE id = ?', [leave.totalDays, leave.userId]);
        }
        const updatedLeave = await (0, database_1.getQuery)('SELECT * FROM leaves WHERE id = ?', [id]);
        res.json({
            success: true,
            data: updatedLeave,
            message: `Congé ${status === 'approved' ? 'approuvé' : 'refusé'} avec succès`
        });
    }
    catch (error) {
        next(error);
    }
};
exports.validateLeave = validateLeave;
const deleteLeave = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        // Vérifier si le congé existe
        const leave = await (0, database_1.getQuery)('SELECT * FROM leaves WHERE id = ?', [id]);
        if (!leave) {
            return next((0, errorHandler_1.createError)('Congé non trouvé', 404));
        }
        // Vérifier que l'utilisateur peut supprimer ce congé
        if (leave.userId !== userId && !['manager', 'rh', 'admin'].includes(req.user.type)) {
            return next((0, errorHandler_1.createError)('Accès refusé', 403));
        }
        // Supprimer le congé
        await (0, database_1.runQuery)('DELETE FROM leaves WHERE id = ?', [id]);
        res.json({
            success: true,
            message: 'Congé supprimé avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteLeave = deleteLeave;
// Validation pour la création de congé
exports.validateCreateLeave = [
    (0, express_validator_1.body)('type').isIn(['annual', 'sick', 'exceptional', 'maternity', 'paternity', 'unpaid']),
    (0, express_validator_1.body)('startDate').isISO8601(),
    (0, express_validator_1.body)('endDate').isISO8601(),
    (0, express_validator_1.body)('reason').optional().trim()
];
// Validation pour la validation de congé
exports.validateLeaveValidation = [
    (0, express_validator_1.body)('status').isIn(['approved', 'rejected']),
    (0, express_validator_1.body)('comment').optional().trim()
];
//# sourceMappingURL=leaveController.js.map