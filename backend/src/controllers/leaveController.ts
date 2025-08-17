import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { getQuery, allQuery, runQuery } from '../utils/database';
import { createError } from '../middleware/errorHandler';

// Fonction pour calculer les jours ouvrables entre deux dates
function calculateWorkingDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  let workingDays = 0;
  const current = new Date(start);

  while (current <= end) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) { // 0 = Dimanche, 6 = Samedi
      workingDays++;
    }
    current.setDate(current.getDate() + 1);
  }

  return workingDays;
}

export const createLeave = async (req: any, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createError('Données invalides', 400));
    }

    const { type, startDate, endDate, reason } = req.body;
    const userId = req.user.id;

    // Vérifier que la date de fin est après la date de début
    if (new Date(endDate) <= new Date(startDate)) {
      return next(createError('La date de fin doit être après la date de début', 400));
    }

    // Calculer le nombre de jours ouvrables
    const totalDays = calculateWorkingDays(startDate, endDate);

    // Vérifier le solde de congés de l'utilisateur
    const user = await getQuery('SELECT annualLeaveQuota, remainingLeaveDays FROM users WHERE id = ?', [userId]);
    if (totalDays > user.remainingLeaveDays) {
      return next(createError('Solde de congés insuffisant', 400));
    }

    // Créer la demande de congé
    const result = await runQuery(
      'INSERT INTO leaves (userId, type, startDate, endDate, totalDays, reason) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, type, startDate, endDate, totalDays, reason]
    );

    const newLeave = await getQuery('SELECT * FROM leaves WHERE id = ?', [result.id]);

    res.status(201).json({
      success: true,
      data: newLeave,
      message: 'Demande de congé créée avec succès'
    });
  } catch (error) {
    next(error);
  }
};

export const getAllLeaves = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, userId, type, dateDebut, dateFin } = req.query;
    
    let sql = `
      SELECT l.*, u.firstName, u.lastName, u.email, u.type as userType, u.department
      FROM leaves l
      JOIN users u ON l.userId = u.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status) {
      sql += ' AND l.status = ?';
      params.push(status);
    }

    if (userId) {
      sql += ' AND l.userId = ?';
      params.push(userId);
    }

    if (type) {
      sql += ' AND l.type = ?';
      params.push(type);
    }

    if (dateDebut) {
      sql += ' AND l.startDate >= ?';
      params.push(dateDebut);
    }

    if (dateFin) {
      sql += ' AND l.endDate <= ?';
      params.push(dateFin);
    }

    sql += ' ORDER BY l.createdAt DESC';

    const leaves = await allQuery(sql, params);

    res.json({
      success: true,
      data: leaves,
      message: 'Congés récupérés avec succès'
    });
  } catch (error) {
    next(error);
  }
};

export const getLeaveById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    
    const leave = await getQuery(`
      SELECT l.*, u.firstName, u.lastName, u.email, u.type as userType, u.department
      FROM leaves l
      JOIN users u ON l.userId = u.id
      WHERE l.id = ?
    `, [id]);
    
    if (!leave) {
      return next(createError('Congé non trouvé', 404));
    }

    res.json({
      success: true,
      data: leave,
      message: 'Congé récupéré avec succès'
    });
  } catch (error) {
    next(error);
  }
};

export const validateLeave = async (req: any, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createError('Données invalides', 400));
    }

    const { id } = req.params;
    const { status, comment } = req.body;

    // Vérifier si le congé existe
    const leave = await getQuery('SELECT * FROM leaves WHERE id = ?', [id]);
    if (!leave) {
      return next(createError('Congé non trouvé', 404));
    }

    // Mettre à jour le statut du congé
    await runQuery(
      'UPDATE leaves SET status = ?, managerComment = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [status, comment, id]
    );

    // Si le congé est approuvé, mettre à jour le solde de l'utilisateur
    if (status === 'approved') {
      await runQuery(
        'UPDATE users SET remainingLeaveDays = remainingLeaveDays - ? WHERE id = ?',
        [leave.totalDays, leave.userId]
      );
    }

    const updatedLeave = await getQuery('SELECT * FROM leaves WHERE id = ?', [id]);

    res.json({
      success: true,
      data: updatedLeave,
      message: `Congé ${status === 'approved' ? 'approuvé' : 'refusé'} avec succès`
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLeave = async (req: any, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Vérifier si le congé existe
    const leave = await getQuery('SELECT * FROM leaves WHERE id = ?', [id]);
    if (!leave) {
      return next(createError('Congé non trouvé', 404));
    }

    // Vérifier que l'utilisateur peut supprimer ce congé
    if (leave.userId !== userId && !['manager', 'rh', 'admin'].includes(req.user.type)) {
      return next(createError('Accès refusé', 403));
    }

    // Supprimer le congé
    await runQuery('DELETE FROM leaves WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Congé supprimé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

// Validation pour la création de congé
export const validateCreateLeave = [
  body('type').isIn(['annual', 'sick', 'exceptional', 'maternity', 'paternity', 'unpaid']),
  body('startDate').isISO8601(),
  body('endDate').isISO8601(),
  body('reason').optional().trim()
];

// Validation pour la validation de congé
export const validateLeaveValidation = [
  body('status').isIn(['approved', 'rejected']),
  body('comment').optional().trim()
]; 