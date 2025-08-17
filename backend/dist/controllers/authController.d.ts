import { Request, Response, NextFunction } from 'express';
export declare const createUser: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const login: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getProfile: (req: any, res: Response, next: NextFunction) => Promise<void>;
export declare const validateCreateUser: import("express-validator").ValidationChain[];
export declare const validateLogin: import("express-validator").ValidationChain[];
//# sourceMappingURL=authController.d.ts.map