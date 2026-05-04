const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenant.controller');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);
router.use(checkRole(['tenant']));

router.get('/my-room', tenantController.getMyRoom);
router.get('/my-bills', tenantController.getMyBills);
router.post('/pay', tenantController.payBill);

module.exports = router;
