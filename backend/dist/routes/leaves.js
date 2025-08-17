"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const leaveController_1 = require("../controllers/leaveController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Toutes les routes nécessitent une authentification
router.use(auth_1.authenticateToken);
// Créer une demande de congé
router.post('/', leaveController_1.validateCreateLeave, leaveController_1.createLeave);
// Récupérer tous les congés
router.get('/', leaveController_1.getAllLeaves);
// Récupérer un congé par ID
router.get('/:id', leaveController_1.getLeaveById);
// Valider/refuser un congé (managers seulement)
router.patch('/:id/validate', auth_1.requireManager, leaveController_1.validateLeaveValidation, leaveController_1.validateLeave);
// Supprimer un congé
router.delete('/:id', leaveController_1.deleteLeave);
exports.default = router;
//# sourceMappingURL=leaves.js.map