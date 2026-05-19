import mongoose, { Document, Schema } from 'mongoose';

export interface IActivity extends Document {
  user: mongoose.Types.ObjectId;
  action: 'CREATE_LEAD' | 'UPDATE_LEAD' | 'DELETE_LEAD' | 'USER_LOGIN' | 'USER_REGISTER';
  details: string;
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: ['CREATE_LEAD', 'UPDATE_LEAD', 'DELETE_LEAD', 'USER_LOGIN', 'USER_REGISTER'],
      required: true,
    },
    details: {
      type: String,
      required: true,
      trim: true,
      maxlength: [200, 'Details cannot exceed 200 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Index for high-performance retrieval of recent logs
activitySchema.index({ createdAt: -1 });

export default mongoose.model<IActivity>('Activity', activitySchema);
