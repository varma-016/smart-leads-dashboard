import { Request, Response, NextFunction } from 'express';
export declare const getLeads: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getLeadById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const createLead: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const updateLead: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const deleteLead: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const exportLeadsCSV: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getLeadStats: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=lead.controller.d.ts.map