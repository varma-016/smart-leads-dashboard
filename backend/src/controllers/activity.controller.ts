import { Request, Response, NextFunction } from 'express';
import Activity from '../models/Activity.model';

// GET /api/activities
export const getActivities = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Fetch the 10 most recent activities
    const activities = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'name email role')
      .lean();

    res.json({
      success: true,
      message: 'Recent activities fetched successfully',
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};
