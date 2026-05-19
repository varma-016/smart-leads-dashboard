import { Request, Response, NextFunction } from 'express';
import User from '../models/User.model';
import { createError } from '../middleware/error.middleware';

// GET /api/users (admin only)
export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const users = await User.find().select('-password').lean();
    res.json({
      success: true,
      message: 'Users fetched successfully',
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/:id/role (admin only)
export const updateUserRole = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { role } = req.body;
    if (!['admin', 'sales'].includes(role)) {
      throw createError('Invalid role. Must be admin or sales.', 400);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      throw createError('User not found', 404);
    }

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id (admin only)
export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (req.params.id === req.user?.id) {
      throw createError('You cannot delete your own account', 400);
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      throw createError('User not found', 404);
    }

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
