import { Request, Response, NextFunction } from 'express';
import { stringify } from 'csv-stringify/sync';
import Lead, { ILead } from '../models/Lead.model';
import { LeadFilters, LeadStatus, LeadSource } from '../types';
import { createError } from '../middleware/error.middleware';
import mongoose from 'mongoose';
import { logActivity } from '../config/activity';

const LEADS_PER_PAGE = 10;


// GET /api/leads
export const getLeads = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      status,
      source,
      search,
      sort = 'latest',
      page = '1',
      limit = String(LEADS_PER_PAGE),
    } = req.query as Record<string, string>;

    const filters: LeadFilters = {
      status: status as LeadStatus,
      source: source as LeadSource,
      search,
      sort: sort as 'latest' | 'oldest',
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    };

    const query: Record<string, unknown> = {};

    if (filters.status) query.status = filters.status;
    if (filters.source) query.source = filters.source;

    if (filters.search) {
      const searchRegex = new RegExp(filters.search, 'i');
      query.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    // Sales users can only see their own leads
    if (req.user?.role === 'sales') {
      query.createdBy = new mongoose.Types.ObjectId(req.user.id);
    }

    const pageNum = filters.page || 1;
    const limitNum = Math.min(filters.limit || LEADS_PER_PAGE, 100);
    const skip = (pageNum - 1) * limitNum;

    const sortOrder = filters.sort === 'oldest' ? 1 : -1;

    const [leads, total] = await Promise.all([
      Lead.find(query)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limitNum)
        .populate('createdBy', 'name email')
        .lean(),
      Lead.countDocuments(query),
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
  } catch (error) {
    next(error);
  }
};

// GET /api/leads/:id
export const getLeadById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('createdBy', 'name email')
      .lean();

    if (!lead) {
      throw createError('Lead not found', 404);
    }

    // Sales users can only view their own leads
    if (
      req.user?.role === 'sales' &&
      lead.createdBy.toString() !== req.user.id
    ) {
      throw createError('Access denied', 403);
    }

    res.json({
      success: true,
      message: 'Lead fetched successfully',
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/leads
export const createLead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, status, source, notes } = req.body;

    const lead = await Lead.create({
      name,
      email,
      status: status || 'New',
      source,
      notes,
      createdBy: req.user?.id,
    });

    const populatedLead = await lead.populate('createdBy', 'name email');

    // Log the lead creation activity
    await logActivity(req.user?.id!, 'CREATE_LEAD', `Created lead "${lead.name}" (${lead.source})`);

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: populatedLead,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/leads/:id
export const updateLead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      throw createError('Lead not found', 404);
    }

    // Sales users can only update their own leads
    if (
      req.user?.role === 'sales' &&
      lead.createdBy.toString() !== req.user.id
    ) {
      throw createError('Access denied. You can only update your own leads.', 403);
    }

    const { name, email, status, source, notes } = req.body;

    const updatedLead = await Lead.findByIdAndUpdate(
      req.params.id,
      { name, email, status, source, notes },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    // Log the lead update activity
    await logActivity(req.user?.id!, 'UPDATE_LEAD', `Updated lead "${updatedLead?.name}" to status: ${updatedLead?.status}`);

    res.json({
      success: true,
      message: 'Lead updated successfully',
      data: updatedLead,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/leads/:id
export const deleteLead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      throw createError('Lead not found', 404);
    }

    // Sales users can only delete their own leads
    if (
      req.user?.role === 'sales' &&
      lead.createdBy.toString() !== req.user.id
    ) {
      throw createError('Access denied. You can only delete your own leads.', 403);
    }

    await Lead.findByIdAndDelete(req.params.id);

    // Log the lead deletion activity
    await logActivity(req.user?.id!, 'DELETE_LEAD', `Deleted lead "${lead.name}"`);

    res.json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/leads/export/csv
export const exportLeadsCSV = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query: Record<string, unknown> = {};

    if (req.user?.role === 'sales') {
      query.createdBy = new mongoose.Types.ObjectId(req.user.id);
    }

    const leads = await Lead.find(query)
      .populate('createdBy', 'name email')
      .lean();

    const csvData = leads.map((lead) => ({
      Name: lead.name,
      Email: lead.email,
      Status: lead.status,
      Source: lead.source,
      Notes: lead.notes || '',
      'Created By': (lead.createdBy as any)?.name || '',
      'Created At': new Date(lead.createdAt).toLocaleDateString(),
    }));

    const csv = stringify(csvData, { header: true });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="leads-${Date.now()}.csv"`
    );
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

// GET /api/leads/stats
export const getLeadStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const matchStage: Record<string, unknown> = {};
    if (req.user?.role === 'sales') {
      matchStage.createdBy = new mongoose.Types.ObjectId(req.user.id);
    }

    const stats = await Lead.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const sourceStats = await Lead.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 },
        },
      },
    ]);

    const total = await Lead.countDocuments(matchStage);

    res.json({
      success: true,
      message: 'Lead stats fetched successfully',
      data: {
        total,
        byStatus: stats.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {} as Record<string, number>),
        bySource: sourceStats.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {} as Record<string, number>),
      },
    });
  } catch (error) {
    next(error);
  }
};
