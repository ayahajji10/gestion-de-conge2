"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUpdateUser = exports.deleteUser = exports.toggleUserStatus = exports.updateUser = exports.getUserById = exports.getAllUsers = void 0;
const express_validator_1 = require("express-validator");
const database_1 = require("../utils/database");
const errorHandler_1 = require("../middleware/errorHandler");
const getAllUsers = async (req, res, next) => {
    try {
        const { search, type, status, department } = req.query;
        let sql = 'SELECT * FROM users WHERE 1=1';
        const params = [];
        if (search) {
            sql += ' AND (firstName LIKE ? OR lastName LIKE ? OR email LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }
        if (type) {
            sql += ' AND type = ?';
            params.push(type);
        }
        if (status) {
            sql += ' AND status = ?';
            params.push(status);
        }
        if (department) {
            sql += ' AND department = ?';
            params.push(department);
        }
        sql += ' ORDER BY createdAt DESC';
        const users = await (0, database_1.allQuery)(sql, params);
        const usersWithoutPassword = users.map(({ password, ...user }) => user);
        res.json({
            success: true,
            data: usersWithoutPassword,
            message: 'Utilisateurs récupérés avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAllUsers = getAllUsers;
const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await (0, database_1.getQuery)('SELECT * FROM users WHERE id = ?', [id]);
        if (!user) {
            return next((0, errorHandler_1.createError)('Utilisateur non trouvé', 404));
        }
        const { password, ...userWithoutPassword } = user;
        res.json({
            success: true,
            data: userWithoutPassword,
            message: 'Utilisateur récupéré avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getUserById = getUserById;
const updateUser = async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next((0, errorHandler_1.createError)('Données invalides', 400));
        }
        const { id } = req.params;
        const { firstName, lastName, department, position, managerId, annualLeaveQuota } = req.body;
        // Vérifier si l'utilisateur existe
        const existingUser = await (0, database_1.getQuery)('SELECT id FROM users WHERE id = ?', [id]);
        if (!existingUser) {
            return next((0, errorHandler_1.createError)('Utilisateur non trouvé', 404));
        }
        // Mettre à jour l'utilisateur
        await (0, database_1.runQuery)('UPDATE users SET firstName = ?, lastName = ?, department = ?, position = ?, managerId = ?, annualLeaveQuota = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [firstName, lastName, department, position, managerId, annualLeaveQuota, id]);
        const updatedUser = await (0, database_1.getQuery)('SELECT * FROM users WHERE id = ?', [id]);
        const { password, ...userWithoutPassword } = updatedUser;
        res.json({
            success: true,
            data: userWithoutPassword,
            message: 'Utilisateur mis à jour avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateUser = updateUser;
const toggleUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        // Vérifier si l'utilisateur existe
        const existingUser = await (0, database_1.getQuery)('SELECT id, status FROM users WHERE id = ?', [id]);
        if (!existingUser) {
            return next((0, errorHandler_1.createError)('Utilisateur non trouvé', 404));
        }
        const newStatus = existingUser.status === 'active' ? 'inactive' : 'active';
        await (0, database_1.runQuery)('UPDATE users SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [newStatus, id]);
        res.json({
            success: true,
            data: { status: newStatus },
            message: `Statut de l'utilisateur changé en ${newStatus}`
        });
    }
    catch (error) {
        next(error);
    }
};
exports.toggleUserStatus = toggleUserStatus;
const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        // Vérifier si l'utilisateur existe
        const existingUser = await (0, database_1.getQuery)('SELECT id FROM users WHERE id = ?', [id]);
        if (!existingUser) {
            return next((0, errorHandler_1.createError)('Utilisateur non trouvé', 404));
        }
        // Vérifier s'il y a des congés associés
        const associatedLeaves = await (0, database_1.getQuery)('SELECT id FROM leaves WHERE userId = ?', [id]);
        if (associatedLeaves) {
            return next((0, errorHandler_1.createError)('Impossible de supprimer un utilisateur avec des congés associés', 400));
        }
        await (0, database_1.runQuery)('DELETE FROM users WHERE id = ?', [id]);
        res.json({
            success: true,
            message: 'Utilisateur supprimé avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteUser = deleteUser;
// Validation pour la mise à jour d'utilisateur
exports.validateUpdateUser = [
    (0, express_validator_1.body)('firstName').optional().notEmpty().trim(),
    (0, express_validator_1.body)('lastName').optional().notEmpty().trim(),
    (0, express_validator_1.body)('department').optional().trim(),
    (0, express_validator_1.body)('position').optional().trim(),
    (0, express_validator_1.body)('managerId').optional().isInt(),
    (0, express_validator_1.body)('annualLeaveQuota').optional().isInt({ min: 0 })
];
//# sourceMappingURL=userController.js.map