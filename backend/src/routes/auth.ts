import { Router } from 'express';
import { createUser, login, getProfile, validateCreateUser, validateLogin } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Route d'inscription
router.post('/register', validateCreateUser, createUser);

// Route de connexion
router.post('/login', validateLogin, login);

// Route pour récupérer le profil (protégée)
router.get('/profile', authenticateToken, getProfile);

export default router; 