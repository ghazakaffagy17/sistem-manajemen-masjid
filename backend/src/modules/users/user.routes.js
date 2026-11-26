const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const ctrl = require('./user.controller');

router.use(authenticate, authorize('ADMIN_PLATFORM'));

router.get('/',                                   ctrl.getAllUsers);
router.get('/login-history',                      ctrl.getLoginHistory);
router.get('/access-requests',                    ctrl.getAccessRequests);
router.post('/access-requests/:requestId/approve', ctrl.approveAccessRequest);
router.post('/access-requests/:requestId/reject',  ctrl.rejectAccessRequest);
router.get('/:userId',                            ctrl.getUserById);
router.post('/',                  ctrl.createUser);
router.put('/:userId',            ctrl.updateUser);
router.delete('/:userId',         ctrl.deleteUser);

module.exports = router;

