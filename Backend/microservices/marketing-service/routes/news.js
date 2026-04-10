const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.get('/', newsController.getNews);
router.get('/:slug', newsController.getNewsDetail);
router.post('/', auth, admin, newsController.createNews);
router.put('/:id', auth, admin, newsController.updateNews);
router.delete('/:id', auth, admin, newsController.deleteNews);
router.patch('/:id/like', newsController.likeNews);

module.exports = router;
