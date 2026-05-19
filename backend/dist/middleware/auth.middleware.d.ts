import { Request, Response, NextFunction } from 'express';
import { IUserPayload } from '../types';
declare global {
    namespace Express {
        interface Request {
            user?: IUserPayload;
        }
    }
}
export declare const authenticate: (req: Request, res: Response, next: NextFunction) => void;
export declare const authorizeAdmin: (req: Request, res: Response, next: NextFunction) => void;
export declare const authorizeRoles: (...roles: string[]) => (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.middleware.d.ts.map