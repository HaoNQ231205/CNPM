const express = require('express');
const router = express.Router();
const landlordController = require('../controllers/landlord.controller');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);
router.use(checkRole(['landlord']));

// Rooms
router.get('/rooms', landlordController.getRooms);
router.post('/rooms', landlordController.createRoom);
router.put('/rooms/:id', landlordController.updateRoom);
router.delete('/rooms/:id', landlordController.deleteRoom);

// Tenants
router.get('/tenants', landlordController.getTenants);
router.get('/tenant-users', landlordController.getAvailableTenantUsers);
router.post('/assign-tenant', landlordController.assignTenant);
router.put('/tenants/:tenant_id', landlordController.updateTenant);
router.delete('/tenants/:tenant_id', landlordController.deleteTenantAssignment);

// Utilities & Bills
router.get('/utilities/latest/:room_id', landlordController.getLatestUtility);
router.post('/utilities', landlordController.createUtility);
router.post('/utilities-and-bills', landlordController.createUtilityAndBills);
router.get('/bills', landlordController.getBills);
router.post('/bills', landlordController.createBill);
router.delete('/bills/:id', landlordController.deleteBill);

// Reports
router.get('/reports', landlordController.getReports);

module.exports = router;
