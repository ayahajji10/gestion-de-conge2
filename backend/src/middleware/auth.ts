import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { createError } from './errorHandler';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    type: string;
    status: string;
  };
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(createError('Token d\'accès requis', 401));
  }

  try {
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    const decoded = jwt.verify(token, secret) as any;
    req.user = decoded;
    next();
  } catch (error) {
    return next(createError('Token invalide', 403));
  }
}

export function requireRole(role: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(createError('Authentification requise', 401));
    }
    if (req.user.type !== role) {
      return next(createError('Accès refusé', 403));
    }
    next();
  };
}

export function requireManager(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    return next(createError('Authentification requise', 401));
  }
  if (!['manager', 'rh', 'admin'].includes(req.user.type)) {
    return next(createError('Accès refusé - Rôle manager requis', 403));
  }
  next();
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    return next(createError('Authentification requise', 401));
  }
  if (req.user.type !== 'admin') {
    return next(createError('Accès refusé - Rôle admin requis', 403));
  }
  next();
}

export function requireRH(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    return next(createError('Authentification requise', 401));
  }
  if (!['rh', 'admin'].includes(req.user.type)) {
    return next(createError('Accès refusé - Rôle RH requis', 403));
  }
  next();
} 