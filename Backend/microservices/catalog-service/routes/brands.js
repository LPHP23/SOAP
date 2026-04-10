const express = require('express');
const router = express.Router();
const brandController = require('../controllers/brandController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.get('/', brandController.getBrands);
router.get('/slug/:slug', brandController.getBrandBySlug);
router.post('/', auth, admin, brandController.createBrand);
router.put('/:id', auth, admin, brandController.updateBrand);
router.delete('/:id', auth, admin, brandController.deleteBrand);

module.exports = router;
