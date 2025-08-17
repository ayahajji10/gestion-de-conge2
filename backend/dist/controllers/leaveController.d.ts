import { Request, Response, NextFunction } from 'express';
export declare const createLeave: (req: any, res: Response, next: NextFunction) => Promise<void>;
export declare const getAllLeaves: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getLeaveById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const validateLeave: (req: any, res: Response, next: NextFunction) => Promise<void>;
export declare const deleteLeave: (req: any, res: Response, next: NextFunction) => Promise<void>;
export declare const validateCreateLeave: import("express-validator").ValidationChain[];
export declare const validateLeaveValidation: import("express-validator").ValidationChain[];
//# sourceMappingURL=leaveController.d.ts.map