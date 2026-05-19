import mongoose, { Document } from 'mongoose';
import { LeadStatus, LeadSource } from '../types';
export interface ILead extends Document {
    name: string;
    email: string;
    status: LeadStatus;
    source: LeadSource;
    notes?: string;
    assignedTo?: mongoose.Types.ObjectId;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<ILead, {}, {}, {}, mongoose.Document<unknown, {}, ILead, {}, mongoose.DefaultSchemaOptions> & ILead & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, ILead>;
export default _default;
//# sourceMappingURL=Lead.model.d.ts.map