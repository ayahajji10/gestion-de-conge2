import { Router } from 'express';
import { 
  getAllUsers, 
  getUserById, 
  updateUser, 
  toggleUserStatus, 
  deleteUser,
  validateUpdateUser 
} from '../controllers/userController';
import { authenticateToken, requireRH, requireAdmin } from '../middleware/auth';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticateToken);

// Récupérer tous les utilisateurs (RH et Admin)
router.get('/', requireRH, getAllUsers);

// Récupérer un utilisateur par ID (RH et Admin)
router.get('/:id', requireRH, getUserById);

// Mettre à jour un utilisateur (RH et Admin)
router.put('/:id', requireRH, validateUpdateUser, updateUser);

// Changer le statut d'un utilisateur (Admin seulement)
router.patch('/:id/status', requireAdmin, toggleUserStatus);

// Supprimer un utilisateur (Admin seulement)
router.delete('/:id', requireAdmin, deleteUser);

export default router; 