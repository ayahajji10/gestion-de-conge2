import { Router } from 'express';
import { 
  createLeave, 
  getAllLeaves, 
  getLeaveById, 
  validateLeave, 
  deleteLeave,
  validateCreateLeave,
  validateLeaveValidation
} from '../controllers/leaveController';
import { authenticateToken, requireManager } from '../middleware/auth';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticateToken);

// Créer une demande de congé
router.post('/', validateCreateLeave, createLeave);

// Récupérer tous les congés
router.get('/', getAllLeaves);

// Récupérer un congé par ID
router.get('/:id', getLeaveById);

// Valider/refuser un congé (managers seulement)
router.patch('/:id/validate', requireManager, validateLeaveValidation, validateLeave);

// Supprimer un congé
router.delete('/:id', deleteLeave);

export default router; 