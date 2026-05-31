const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const bookController = require('../controllers/bookController');
const { protect } = require('../middleware/authMiddleware');

// Multer Storage Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

router.get('/', bookController.getAllBooks);
router.get('/new', protect, bookController.renderNewForm);
router.post('/', protect, upload.array('images', 5), bookController.createBook);
router.post('/:id/status', protect, bookController.updateStatus);
router.get('/:id', bookController.getBookDetail);

module.exports = router;
