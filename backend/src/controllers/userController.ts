import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { getQuery, allQuery, runQuery } from '../utils/database';
import { createError } from '../middleware/errorHandler';

export const getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, type, status, department } = req.query;
    
    let sql = 'SELECT * FROM users WHERE 1=1';
    const params: any[] = [];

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

    const users = await allQuery(sql, params);
    const usersWithoutPassword = users.map(({ password, ...user }) => user);

    res.json({
      success: true,
      data: usersWithoutPassword,
      message: 'Utilisateurs récupérés avec succès'
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await getQuery('SELECT * FROM users WHERE id = ?', [id]);
    
    if (!user) {
      return next(createError('Utilisateur non trouvé', 404));
    }

    const { password, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: userWithoutPassword,
      message: 'Utilisateur récupéré avec succès'
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createError('Données invalides', 400));
    }

    const { id } = req.params;
    const { firstName, lastName, department, position, managerId, annualLeaveQuota } = req.body;

    // Vérifier si l'utilisateur existe
    const existingUser = await getQuery('SELECT id FROM users WHERE id = ?', [id]);
    if (!existingUser) {
      return next(createError('Utilisateur non trouvé', 404));
    }

    // Mettre à jour l'utilisateur
    await runQuery(
      'UPDATE users SET firstName = ?, lastName = ?, department = ?, position = ?, managerId = ?, annualLeaveQuota = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [firstName, lastName, department, position, managerId, annualLeaveQuota, id]
    );

    const updatedUser = await getQuery('SELECT * FROM users WHERE id = ?', [id]);
    const { password, ...userWithoutPassword } = updatedUser;

    res.json({
      success: true,
      data: userWithoutPassword,
      message: 'Utilisateur mis à jour avec succès'
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    // Vérifier si l'utilisateur existe
    const existingUser = await getQuery('SELECT id, status FROM users WHERE id = ?', [id]);
    if (!existingUser) {
      return next(createError('Utilisateur non trouvé', 404));
    }

    const newStatus = existingUser.status === 'active' ? 'inactive' : 'active';

    await runQuery(
      'UPDATE users SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [newStatus, id]
    );

    res.json({
      success: true,
      data: { status: newStatus },
      message: `Statut de l'utilisateur changé en ${newStatus}`
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    // Vérifier si l'utilisateur existe
    const existingUser = await getQuery('SELECT id FROM users WHERE id = ?', [id]);
    if (!existingUser) {
      return next(createError('Utilisateur non trouvé', 404));
    }

    // Vérifier s'il y a des congés associés
    const associatedLeaves = await getQuery('SELECT id FROM leaves WHERE userId = ?', [id]);
    if (associatedLeaves) {
      return next(createError('Impossible de supprimer un utilisateur avec des congés associés', 400));
    }

    await runQuery('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Utilisateur supprimé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

// Validation pour la mise à jour d'utilisateur
export const validateUpdateUser = [
  body('firstName').optional().notEmpty().trim(),
  body('lastName').optional().notEmpty().trim(),
  body('department').optional().trim(),
  body('position').optional().trim(),
  body('managerId').optional().isInt(),
  body('annualLeaveQuota').optional().isInt({ min: 0 })
]; 