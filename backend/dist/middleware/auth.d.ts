import { Request, Response, NextFunction } from 'express';
export interface AuthenticatedRequest extends Request {
    user?: {
        id: number;
        email: string;
        type: string;
        status: string;
    };
}
export declare function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
export declare function requireRole(role: string): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare function requireManager(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
export declare function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
export declare function requireRH(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.d.ts.map