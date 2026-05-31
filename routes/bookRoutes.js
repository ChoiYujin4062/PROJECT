const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const bookController = require('../controllers/bookController');
const { protect } = require('../middleware/authMiddleware');

// Multer Storage Setup
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', bookController.getAllBooks);
router.get('/new', protect, bookController.renderNewForm);
router.post('/', protect, upload.array('images', 5), bookController.createBook);
router.post('/:id/status', protect, bookController.updateStatus);
router.get('/:id', bookController.getBookDetail);

module.exports = router;
