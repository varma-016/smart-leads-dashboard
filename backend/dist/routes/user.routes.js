"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const router = (0, express_1.Router)();
// Protect all routes to authenticated admins only
router.use(auth_middleware_1.authenticate);
router.use(auth_middleware_1.authorizeAdmin);
const updateRoleValidation = [
    (0, express_validator_1.body)('role')
        .isIn(['admin', 'sales'])
        .withMessage('Role must be either admin or sales'),
];
router.get('/', user_controller_1.getAllUsers);
router.put('/:id/role', (0, validate_middleware_1.validate)(updateRoleValidation), user_controller_1.updateUserRole);
router.delete('/:id', user_controller_1.deleteUser);
exports.default = router;
//# sourceMappingURL=user.routes.js.map