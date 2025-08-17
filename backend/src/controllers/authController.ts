import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getQuery, runQuery } from '../utils/database';
import { createError } from '../middleware/errorHandler';

export const createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createError('Données invalides', 400));
    }

    const { email, password, firstName, lastName, type, department, position, managerId, annualLeaveQuota } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await getQuery('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return next(createError('Un utilisateur avec cet email existe déjà', 409));
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const result = await runQuery(
      'INSERT INTO users (email, password, firstName, lastName, type, department, position, managerId, annualLeaveQuota, remainingLeaveDays) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [email, hashedPassword, firstName, lastName, type, department, position, managerId, annualLeaveQuota || 25, annualLeaveQuota || 25]
    );

    const newUser = await getQuery('SELECT * FROM users WHERE id = ?', [result.id]);

    res.status(201).json({
      success: true,
      data: newUser,
      message: 'Utilisateur créé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createError('Données invalides', 400));
    }

    const { email, password } = req.body;

    // Vérifier si l'utilisateur existe
    const user = await getQuery('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return next(createError('Email ou mot de passe incorrect', 401));
    }

    // Vérifier le mot de passe
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return next(createError('Email ou mot de passe incorrect', 401));
    }

    // Vérifier le statut de l'utilisateur
    if (user.status !== 'active') {
      return next(createError('Compte désactivé', 403));
    }

    // Générer le token JWT
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    const token = jwt.sign(
      { id: user.id, email: user.email, type: user.type, status: user.status },
      secret,
      { expiresIn: '24h' }
    );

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
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req: any, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await getQuery('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return next(createError('Utilisateur non trouvé', 404));
    }

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: userWithoutPassword,
      message: 'Profil récupéré avec succès'
    });
  } catch (error) {
    next(error);
  }
};

// Validation pour la création d'utilisateur
export const validateCreateUser = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').notEmpty().trim(),
  body('lastName').notEmpty().trim(),
  body('type').isIn(['employee', 'manager', 'rh', 'admin'])
];

// Validation pour la connexion
export const validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
]; 