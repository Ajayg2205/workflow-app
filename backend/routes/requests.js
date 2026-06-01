// routes/requests.js
const router     = require('express').Router();
const ctrl       = require('../controllers/requestController');
const { authenticate, authorize } = require('../middleware/auth');
const { createRequestValidator, updateStatusValidator } = require('../validators/requestValidators');
const validate   = require('../utils/validationResult');

// All routes require authentication
router.use(authenticate);

// User: create request
router.post('/', createRequestValidator, validate, ctrl.createRequest);

// User: my own requests
router.get('/my', ctrl.getMyRequests);

// Admin + Manager: all requests with filters
router.get('/', authorize('Admin', 'Manager'), ctrl.getAllRequests);

// Admin: dashboard stats
router.get('/stats', authorize('Admin'), ctrl.getDashboardStats);

// All roles: view single request (ownership enforced inside)
router.get('/:id', ctrl.getRequestById);

// All roles: update status (transition validation inside)
router.patch('/:id/status', updateStatusValidator, validate, ctrl.updateRequestStatus);

// All roles: view logs (ownership enforced inside)
router.get('/:id/logs', ctrl.getRequestLogs);

module.exports = router;
