"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUserRole = exports.getAllUsers = void 0;
const User_model_1 = __importDefault(require("../models/User.model"));
const error_middleware_1 = require("../middleware/error.middleware");
// GET /api/users (admin only)
const getAllUsers = async (req, res, next) => {
    try {
        const users = await User_model_1.default.find().select('-password').lean();
        res.json({
            success: true,
            message: 'Users fetched successfully',
            data: users,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAllUsers = getAllUsers;
// PUT /api/users/:id/role (admin only)
const updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        if (!['admin', 'sales'].includes(role)) {
            throw (0, error_middleware_1.createError)('Invalid role. Must be admin or sales.', 400);
        }
        const user = await User_model_1.default.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
        if (!user) {
            throw (0, error_middleware_1.createError)('User not found', 404);
        }
        res.json({
            success: true,
            message: 'User role updated successfully',
            data: user,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateUserRole = updateUserRole;
// DELETE /api/users/:id (admin only)
const deleteUser = async (req, res, next) => {
    try {
        if (req.params.id === req.user?.id) {
            throw (0, error_middleware_1.createError)('You cannot delete your own account', 400);
        }
        const user = await User_model_1.default.findByIdAndDelete(req.params.id);
        if (!user) {
            throw (0, error_middleware_1.createError)('User not found', 404);
        }
        res.json({
            success: true,
            message: 'User deleted successfully',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteUser = deleteUser;
//# sourceMappingURL=user.controller.js.map