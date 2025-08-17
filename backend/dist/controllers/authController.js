"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateLogin = exports.validateCreateUser = exports.getProfile = exports.login = exports.createUser = void 0;
const express_validator_1 = require("express-validator");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../utils/database");
const errorHandler_1 = require("../middleware/errorHandler");
const createUser = async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next((0, errorHandler_1.createError)('Données invalides', 400));
        }
        const { email, password, firstName, lastName, type, department, position, managerId, annualLeaveQuota } = req.body;
        // Vérifier si l'utilisateur existe déjà
        const existingUser = await (0, database_1.getQuery)('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser) {
            return next((0, errorHandler_1.createError)('Un utilisateur avec cet email existe déjà', 409));
        }
        // Hasher le mot de passe
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        // Créer l'utilisateur
        const result = await (0, database_1.runQuery)('INSERT INTO users (email, password, firstName, lastName, type, department, position, managerId, annualLeaveQuota, remainingLeaveDays) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [email, hashedPassword, firstName, lastName, type, department, position, managerId, annualLeaveQuota || 25, annualLeaveQuota || 25]);
        const newUser = await (0, database_1.getQuery)('SELECT * FROM users WHERE id = ?', [result.id]);
        res.status(201).json({
            success: true,
            data: newUser,
            message: 'Utilisateur créé avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createUser = createUser;
const login = async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next((0, errorHandler_1.createError)('Données invalides', 400));
        }
        const { email, password } = req.body;
        // Vérifier si l'utilisateur existe
        const user = await (0, database_1.getQuery)('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            return next((0, errorHandler_1.createError)('Email ou mot de passe incorrect', 401));
        }
        // Vérifier le mot de passe
        const isValidPassword = await bcryptjs_1.default.compare(password, user.password);
        if (!isValidPassword) {
            return next((0, errorHandler_1.createError)('Email ou mot de passe incorrect', 401));
        }
        // Vérifier le statut de l'utilisateur
        if (user.status !== 'active') {
            return next((0, errorHandler_1.createError)('Compte désactivé', 403));
        }
        // Générer le token JWT
        const secret = process.env.JWT_SECRET || 'your-secret-key';
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, type: user.type, status: user.status }, secret, { expiresIn: '24h' });
        // Retirer le mot de passe de la réponse
        const { password: _, ...userWithoutPassword } = user;
        res.json({
            success: true,
            data: {
                user: userWithoutPassword,
                token
            },
            message: 'Connexion réussie'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const getProfile = async (req, res, next) => {
    try {
        const user = await (0, database_1.getQuery)('SELECT * FROM users WHERE id = ?', [req.user.id]);
        if (!user) {
            return next((0, errorHandler_1.createError)('Utilisateur non trouvé', 404));
        }
        const { password: _, ...userWithoutPassword } = user;
        res.json({
            success: true,
            data: userWithoutPassword,
            message: 'Profil récupéré avec succès'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProfile = getProfile;
// Validation pour la création d'utilisateur
exports.validateCreateUser = [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').isLength({ min: 6 }),
    (0, express_validator_1.body)('firstName').notEmpty().trim(),
    (0, express_validator_1.body)('lastName').notEmpty().trim(),
    (0, express_validator_1.body)('type').isIn(['employee', 'manager', 'rh', 'admin'])
];
// Validation pour la connexion
exports.validateLogin = [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').notEmpty()
];
//# sourceMappingURL=authController.js.map