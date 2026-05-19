import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import { IUserPayload } from '../types';
import { createError } from '../middleware/error.middleware';
import { logActivity } from '../config/activity';

const generateToken = (payload: IUserPayload): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not configured');
  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  } as jwt.SignOptions);
};

// POST /api/auth/register
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw createError('User with this email already exists', 409);
    }

    // Only allow admin creation if no users exist or requester is admin
    const userCount = await User.countDocuments();
    const assignedRole = userCount === 0 ? 'admin' : (role === 'admin' ? 'sales' : (role || 'sales'));

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
    });

    // Log the user registration activity
    await logActivity((user._id as any).toString(), 'USER_REGISTER', `New user registered: ${user.name} (${user.role})`);

    const payload: IUserPayload = {
      id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    };

    const token = generateToken(payload);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        token,
        user: {
          id: (user._id as any).toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw createError('Invalid email or password', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw createError('Invalid email or password', 401);
    }

    const payload: IUserPayload = {
      id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    };

    const token = generateToken(payload);

    // Log the successful user login activity
    await logActivity((user._id as any).toString(), 'USER_LOGIN', `User logged in: ${user.name}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: (user._id as any).toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user) {
      throw createError('User not found', 404);
    }

    res.json({
      success: true,
      message: 'User fetched successfully',
      data: {
        id: (user._id as any).toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
