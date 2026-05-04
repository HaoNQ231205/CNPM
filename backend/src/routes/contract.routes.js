const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contract.controller');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);
router.use(checkRole(['landlord']));

router.get('/', contractController.getContracts);
router.post('/', contractController.createContract);
router.put('/:id', contractController.updateContract);
router.delete('/:id', contractController.deleteContract);

module.exports = router;
