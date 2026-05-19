"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLeadStats = exports.exportLeadsCSV = exports.deleteLead = exports.updateLead = exports.createLead = exports.getLeadById = exports.getLeads = void 0;
const sync_1 = require("csv-stringify/sync");
const Lead_model_1 = __importDefault(require("../models/Lead.model"));
const error_middleware_1 = require("../middleware/error.middleware");
const mongoose_1 = __importDefault(require("mongoose"));
const LEADS_PER_PAGE = 10;
// GET /api/leads
const getLeads = async (req, res, next) => {
    try {
        const { status, source, search, sort = 'latest', page = '1', limit = String(LEADS_PER_PAGE), } = req.query;
        const filters = {
            status: status,
            source: source,
            search,
            sort: sort,
            page: parseInt(page, 10),
            limit: parseInt(limit, 10),
        };
        const query = {};
        if (filters.status)
            query.status = filters.status;
        if (filters.source)
            query.source = filters.source;
        if (filters.search) {
            const searchRegex = new RegExp(filters.search, 'i');
            query.$or = [{ name: searchRegex }, { email: searchRegex }];
        }
        // Sales users can only see their own leads
        if (req.user?.role === 'sales') {
            query.createdBy = new mongoose_1.default.Types.ObjectId(req.user.id);
        }
        const pageNum = filters.page || 1;
        const limitNum = Math.min(filters.limit || LEADS_PER_PAGE, 100);
        const skip = (pageNum - 1) * limitNum;
        const sortOrder = filters.sort === 'oldest' ? 1 : -1;
        const [leads, total] = await Promise.all([
            Lead_model_1.default.find(query)
                .sort({ createdAt: sortOrder })
                .skip(skip)
                .limit(limitNum)
                .populate('createdBy', 'name email')
                .lean(),
            Lead_model_1.default.countDocuments(query),
        ]);
        const totalPages = Math.ceil(total / limitNum);
        res.json({
            success: true,
            message: 'Leads fetched successfully',
            data: leads,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages,
                hasNextPage: pageNum < totalPages,
                hasPrevPage: pageNum > 1,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getLeads = getLeads;
// GET /api/leads/:id
const getLeadById = async (req, res, next) => {
    try {
        const lead = await Lead_model_1.default.findById(req.params.id)
            .populate('createdBy', 'name email')
            .lean();
        if (!lead) {
            throw (0, error_middleware_1.createError)('Lead not found', 404);
        }
        // Sales users can only view their own leads
        if (req.user?.role === 'sales' &&
            lead.createdBy.toString() !== req.user.id) {
            throw (0, error_middleware_1.createError)('Access denied', 403);
        }
        res.json({
            success: true,
            message: 'Lead fetched successfully',
            data: lead,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getLeadById = getLeadById;
// POST /api/leads
const createLead = async (req, res, next) => {
    try {
        const { name, email, status, source, notes } = req.body;
        const lead = await Lead_model_1.default.create({
            name,
            email,
            status: status || 'New',
            source,
            notes,
            createdBy: req.user?.id,
        });
        const populatedLead = await lead.populate('createdBy', 'name email');
        res.status(201).json({
            success: true,
            message: 'Lead created successfully',
            data: populatedLead,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createLead = createLead;
// PUT /api/leads/:id
const updateLead = async (req, res, next) => {
    try {
        const lead = await Lead_model_1.default.findById(req.params.id);
        if (!lead) {
            throw (0, error_middleware_1.createError)('Lead not found', 404);
        }
        // Sales users can only update their own leads
        if (req.user?.role === 'sales' &&
            lead.createdBy.toString() !== req.user.id) {
            throw (0, error_middleware_1.createError)('Access denied. You can only update your own leads.', 403);
        }
        const { name, email, status, source, notes } = req.body;
        const updatedLead = await Lead_model_1.default.findByIdAndUpdate(req.params.id, { name, email, status, source, notes }, { new: true, runValidators: true }).populate('createdBy', 'name email');
        res.json({
            success: true,
            message: 'Lead updated successfully',
            data: updatedLead,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateLead = updateLead;
// DELETE /api/leads/:id
const deleteLead = async (req, res, next) => {
    try {
        const lead = await Lead_model_1.default.findById(req.params.id);
        if (!lead) {
            throw (0, error_middleware_1.createError)('Lead not found', 404);
        }
        // Sales users can only delete their own leads
        if (req.user?.role === 'sales' &&
            lead.createdBy.toString() !== req.user.id) {
            throw (0, error_middleware_1.createError)('Access denied. You can only delete your own leads.', 403);
        }
        await Lead_model_1.default.findByIdAndDelete(req.params.id);
        res.json({
            success: true,
            message: 'Lead deleted successfully',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteLead = deleteLead;
// GET /api/leads/export/csv
const exportLeadsCSV = async (req, res, next) => {
    try {
        const query = {};
        if (req.user?.role === 'sales') {
            query.createdBy = new mongoose_1.default.Types.ObjectId(req.user.id);
        }
        const leads = await Lead_model_1.default.find(query)
            .populate('createdBy', 'name email')
            .lean();
        const csvData = leads.map((lead) => ({
            Name: lead.name,
            Email: lead.email,
            Status: lead.status,
            Source: lead.source,
            Notes: lead.notes || '',
            'Created By': lead.createdBy?.name || '',
            'Created At': new Date(lead.createdAt).toLocaleDateString(),
        }));
        const csv = (0, sync_1.stringify)(csvData, { header: true });
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="leads-${Date.now()}.csv"`);
        res.send(csv);
    }
    catch (error) {
        next(error);
    }
};
exports.exportLeadsCSV = exportLeadsCSV;
// GET /api/leads/stats
const getLeadStats = async (req, res, next) => {
    try {
        const matchStage = {};
        if (req.user?.role === 'sales') {
            matchStage.createdBy = new mongoose_1.default.Types.ObjectId(req.user.id);
        }
        const stats = await Lead_model_1.default.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                },
            },
        ]);
        const sourceStats = await Lead_model_1.default.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$source',
                    count: { $sum: 1 },
                },
            },
        ]);
        const total = await Lead_model_1.default.countDocuments(matchStage);
        res.json({
            success: true,
            message: 'Lead stats fetched successfully',
            data: {
                total,
                byStatus: stats.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {}),
                bySource: sourceStats.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {}),
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getLeadStats = getLeadStats;
//# sourceMappingURL=lead.controller.js.map