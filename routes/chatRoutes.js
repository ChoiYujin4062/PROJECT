const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All chat routes require authentication

router.get('/', chatController.getRooms);
router.post('/', chatController.createRoom);
router.post('/:id/rate', chatController.rateUser);
router.get('/:id', chatController.getMessages);

module.exports = router;
