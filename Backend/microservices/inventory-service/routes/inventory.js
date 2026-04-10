const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.get('/:productId', inventoryController.getInventory);
router.post('/', auth, admin, inventoryController.createInventory);
router.put('/:productId', auth, admin, inventoryController.updateInventory);

module.exports = router;
