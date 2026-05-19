import mongoose from 'mongoose';
import Activity from '../models/Activity.model';

export const logActivity = async (
  userId: string | mongoose.Types.ObjectId,
  action: 'CREATE_LEAD' | 'UPDATE_LEAD' | 'DELETE_LEAD' | 'USER_LOGIN' | 'USER_REGISTER',
  details: string
): Promise<void> => {
  try {
    await Activity.create({
      user: userId,
      action,
      details,
    });
    console.log(`📝 Activity logged: [${action}] by User ${userId} - "${details}"`);
  } catch (error) {
    console.error('❌ Failed to log activity to database:', error);
  }
};
