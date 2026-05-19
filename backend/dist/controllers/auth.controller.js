"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.login = exports.register = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_model_1 = __importDefault(require("../models/User.model"));
const error_middleware_1 = require("../middleware/error.middleware");
const generateToken = (payload) => {
    const secret = process.env.JWT_SECRET;
    if (!secret)
        throw new Error('JWT_SECRET not configured');
    return jsonwebtoken_1.default.sign(payload, secret, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};
// POST /api/auth/register
const register = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;
        const existingUser = await User_model_1.default.findOne({ email });
        if (existingUser) {
            throw (0, error_middleware_1.createError)('User with this email already exists', 409);
        }
        // Only allow admin creation if no users exist or requester is admin
        const userCount = await User_model_1.default.countDocuments();
        const assignedRole = userCount === 0 ? 'admin' : (role === 'admin' ? 'sales' : (role || 'sales'));
        const user = await User_model_1.default.create({
            name,
            email,
            password,
            role: assignedRole,
        });
        const payload = {
            id: user._id.toString(),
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
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.register = register;
// POST /api/auth/login
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User_model_1.default.findOne({ email }).select('+password');
        if (!user) {
            throw (0, error_middleware_1.createError)('Invalid email or password', 401);
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            throw (0, error_middleware_1.createError)('Invalid email or password', 401);
        }
        const payload = {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
        };
        const token = generateToken(payload);
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
// GET /api/auth/me
const getMe = async (req, res, next) => {
    try {
        const user = await User_model_1.default.findById(req.user?.id);
        if (!user) {
            throw (0, error_middleware_1.createError)('User not found', 404);
        }
        res.json({
            success: true,
            message: 'User fetched successfully',
            data: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMe = getMe;
//# sourceMappingURL=auth.controller.js.map