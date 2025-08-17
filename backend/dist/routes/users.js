"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_1 = require("../controllers/userController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Toutes les routes nécessitent une authentification
router.use(auth_1.authenticateToken);
// Récupérer tous les utilisateurs (RH et Admin)
router.get('/', auth_1.requireRH, userController_1.getAllUsers);
// Récupérer un utilisateur par ID (RH et Admin)
router.get('/:id', auth_1.requireRH, userController_1.getUserById);
// Mettre à jour un utilisateur (RH et Admin)
router.put('/:id', auth_1.requireRH, userController_1.validateUpdateUser, userController_1.updateUser);
// Changer le statut d'un utilisateur (Admin seulement)
router.patch('/:id/status', auth_1.requireAdmin, userController_1.toggleUserStatus);
// Supprimer un utilisateur (Admin seulement)
router.delete('/:id', auth_1.requireAdmin, userController_1.deleteUser);
exports.default = router;
//# sourceMappingURL=users.js.map