"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const lead_controller_1 = require("../controllers/lead.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const router = (0, express_1.Router)();
const leadValidation = [
    (0, express_validator_1.body)('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters'),
    (0, express_validator_1.body)('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    (0, express_validator_1.body)('status')
        .optional()
        .isIn(['New', 'Contacted', 'Qualified', 'Lost'])
        .withMessage('Invalid lead status'),
    (0, express_validator_1.body)('source')
        .isIn(['Website', 'Instagram', 'Referral'])
        .withMessage('Source must be Website, Instagram, or Referral'),
    (0, express_validator_1.body)('notes')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Notes cannot exceed 500 characters'),
];
const leadUpdateValidation = [
    (0, express_validator_1.body)('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters'),
    (0, express_validator_1.body)('email')
        .optional()
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    (0, express_validator_1.body)('status')
        .optional()
        .isIn(['New', 'Contacted', 'Qualified', 'Lost'])
        .withMessage('Invalid lead status'),
    (0, express_validator_1.body)('source')
        .optional()
        .isIn(['Website', 'Instagram', 'Referral'])
        .withMessage('Source must be Website, Instagram, or Referral'),
    (0, express_validator_1.body)('notes')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Notes cannot exceed 500 characters'),
];
// All routes are protected by auth
router.use(auth_middleware_1.authenticate);
router.get('/', lead_controller_1.getLeads);
router.get('/stats', lead_controller_1.getLeadStats);
router.get('/export/csv', lead_controller_1.exportLeadsCSV);
router.get('/:id', lead_controller_1.getLeadById);
router.post('/', (0, validate_middleware_1.validate)(leadValidation), lead_controller_1.createLead);
router.put('/:id', (0, validate_middleware_1.validate)(leadUpdateValidation), lead_controller_1.updateLead);
router.delete('/:id', lead_controller_1.deleteLead);
exports.default = router;
//# sourceMappingURL=lead.routes.js.map