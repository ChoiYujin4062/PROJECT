const ChatRoom = require('../models/ChatRoom');
const Message = require('../models/Message');
const Book = require('../models/Book');
const User = require('../models/User');

const chatController = {
  // Get all chat rooms for current user
  getRooms: async (req, res) => {
    try {
      const rooms = await ChatRoom.find({
        $or: [{ buyer: req.user._id }, { seller: req.user._id }]
      })
      .populate('book', 'title')
      .populate('buyer', 'name')
      .populate('seller', 'name')
      .sort({ updatedAt: -1 });

      res.render('chats/rooms', { title: '채팅 목록', rooms });
    } catch (err) {
      console.error(err);
      res.status(500).send('채팅 목록을 불러오는 도중 오류가 발생했습니다.');
    }
  },

  // Create or find a chat room
  createRoom: async (req, res) => {
    try {
      const { bookId, receiverId } = req.body;
      
      let room = await ChatRoom.findOne({
        book: bookId,
        buyer: req.user._id,
        seller: receiverId
      });

      if (!room) {
        room = new ChatRoom({
          book: bookId,
          buyer: req.user._id,
          seller: receiverId
        });
        await room.save();
      }

      res.redirect(`/chats/${room._id}`);
    } catch (err) {
      console.error(err);
      res.status(500).send('채팅방을 생성하는 도중 오류가 발생했습니다.');
    }
  },

  // Get messages in a specific room
  getMessages: async (req, res) => {
    try {
      const room = await ChatRoom.findById(req.params.id)
        .populate('book', 'title price')
        .populate('buyer', 'name')
        .populate('seller', 'name');

      if (!room) return res.status(404).send('채팅방을 찾을 수 없습니다.');

      const messages = await Message.find({ room: room._id })
        .populate('sender', 'name')
        .sort({ createdAt: 1 });
      res.render('chats/detail', { title: '채팅', room, messages });
    } catch (err) {
      console.error(err);
      res.status(500).send('메시지를 불러오는 도중 오류가 발생했습니다.');
    }
  },

  // Handle Manner Score Rating
  rateUser: async (req, res) => {
    try {
      const { id } = req.params; // Room ID
      const { score } = req.body;
      const numericScore = parseFloat(score);

      console.log(`Rating Attempt - Room: ${id}, Score: ${numericScore}, User: ${req.user._id}`);

      const room = await ChatRoom.findById(id);
      if (!room) {
        console.error('Room not found');
        return res.status(404).json({ success: false, message: '채팅방을 찾을 수 없습니다.' });
      }

      const isBuyer = room.buyer.toString() === req.user._id.toString();
      const isSeller = room.seller.toString() === req.user._id.toString();

      console.log(`User Role - isBuyer: ${isBuyer}, isSeller: ${isSeller}`);

      if (!isBuyer && !isSeller) {
        console.error('Permission denied');
        return res.status(403).json({ success: false, message: '평가 권한이 없습니다.' });
      }

      // Check if already rated
      if ((isBuyer && room.buyerRated) || (isSeller && room.sellerRated)) {
        console.error('Already rated');
        return res.status(400).json({ success: false, message: '이미 평가를 완료했습니다.' });
      }

      // Target user to rate
      const targetUserId = isBuyer ? room.seller : room.buyer;
      const targetUser = await User.findById(targetUserId);

      if (!targetUser) {
        console.error('Target user not found');
        return res.status(404).json({ success: false, message: '평가 대상을 찾을 수 없습니다.' });
      }

      // Update target user's score
      targetUser.mannerScoreSum += numericScore;
      targetUser.mannerScoreCount += 1;
      await targetUser.save();

      // Mark as rated in room
      if (isBuyer) room.buyerRated = true;
      if (isSeller) room.sellerRated = true;
      await room.save();

      console.log('Rating Successful');
      res.json({ success: true, message: '평가가 완료되었습니다.' });
    } catch (err) {
      console.error('❌ Rating Error Detail:', err);
      res.status(500).json({ success: false, message: `평가 도중 오류가 발생했습니다: ${err.message}` });
    }
  }
};

module.exports = chatController;
