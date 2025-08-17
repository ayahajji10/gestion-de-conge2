"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = authenticateToken;
exports.requireRole = requireRole;
exports.requireManager = requireManager;
exports.requireAdmin = requireAdmin;
exports.requireRH = requireRH;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const errorHandler_1 = require("./errorHandler");
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return next((0, errorHandler_1.createError)('Token d\'accès requis', 401));
    }
    try {
        const secret = process.env.JWT_SECRET || 'your-secret-key';
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        req.user = decoded;
        next();
    }
    catch (error) {
        return next((0, errorHandler_1.createError)('Token invalide', 403));
    }
}
function requireRole(role) {
    return (req, res, next) => {
        if (!req.user) {
            return next((0, errorHandler_1.createError)('Authentification requise', 401));
        }
        if (req.user.type !== role) {
            return next((0, errorHandler_1.createError)('Accès refusé', 403));
        }
        next();
    };
}
function requireManager(req, res, next) {
    if (!req.user) {
        return next((0, errorHandler_1.createError)('Authentification requise', 401));
    }
    if (!['manager', 'rh', 'admin'].includes(req.user.type)) {
        return next((0, errorHandler_1.createError)('Accès refusé - Rôle manager requis', 403));
    }
    next();
}
function requireAdmin(req, res, next) {
    if (!req.user) {
        return next((0, errorHandler_1.createError)('Authentification requise', 401));
    }
    if (req.user.type !== 'admin') {
        return next((0, errorHandler_1.createError)('Accès refusé - Rôle admin requis', 403));
    }
    next();
}
function requireRH(req, res, next) {
    if (!req.user) {
        return next((0, errorHandler_1.createError)('Authentification requise', 401));
    }
    if (!['rh', 'admin'].includes(req.user.type)) {
        return next((0, errorHandler_1.createError)('Accès refusé - Rôle RH requis', 403));
    }
    next();
}
//# sourceMappingURL=auth.js.map