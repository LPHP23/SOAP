const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Apply cache middleware cho GET requests
router.get('*', (req, res, next) => next());

// Clear cache cho write operations
router.post('*', (req, res, next) => next());
router.put('*', (req, res, next) => next());
router.delete('*', (req, res, next) => next());

router.get('/', productController.getProducts);
router.post('/', auth, admin, productController.createProduct);
router.get('/xakho', productController.getXakhoProducts);
router.get('/search', productController.searchProducts);
router.get('/autocomplete', productController.autocomplete);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/:id', productController.getProduct);
router.put('/:identifier', auth, admin, productController.updateProduct);
router.delete('/:identifier', auth, admin, productController.deleteProduct);

module.exports = router;
