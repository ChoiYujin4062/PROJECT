require('dotenv').config();
const express = require('express');
const dns = require("dns"); dns.setServers(["1.1.1.1", "1.0.0.1"]);
const mongoose = require('mongoose');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cookieParser = require('cookie-parser');
const axios = require('axios');

const { authMiddleware } = require('./middleware/authMiddleware');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const chatRoutes = require('./routes/chatRoutes');
const Message = require('./models/Message');
const ChatRoom = require('./models/ChatRoom');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(authMiddleware);

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB Successfully!'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error Details:');
    console.error(err.message);
    if (err.message.includes('IP not whitelisted')) {
      console.error('👉 Hint: Please check your MongoDB Atlas Network Access settings.');
    }
  });

// Routes
app.use('/auth', authRoutes);
app.use('/books', bookRoutes);
app.use('/chats', chatRoutes);

// ISBN Search Proxy (Hardened Scraper with Strict Filtering)
app.get('/api/isbn/:isbn', async (req, res) => {
  // Clean ISBN input (remove hyphens)
  const isbn = req.params.isbn.replace(/-/g, '');
  console.log(`🔍 Searching ISBN: ${isbn}`);

  const NOISE_LIST = ['목차에서', '검색', '미리보기', '장바구니', '담기', '리뷰', '평점', '무료배송'];

  const isNoise = (text) => {
    if (!text) return true;
    return NOISE_LIST.some(noise => text.includes(noise));
  };

  try {
    // 1. Google Books
    try {
      const googleRes = await axios.get(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 2000
      });
      if (googleRes.data.totalItems > 0) {
        const book = googleRes.data.items[0].volumeInfo;
        console.log(`✅ Found on Google: ${book.title}`);
        return res.json({
          documents: [{
            title: book.title,
            authors: book.authors || ['저자 미상'],
            contents: book.description || '설명 없음'
          }]
        });
      }
    } catch (e) {}

    // 2. Yes24 (Refined)
    try {
      const yes24Url = `http://www.yes24.com/Product/Search?domain=ALL&query=${isbn}`;
      const { data: yHtml } = await axios.get(yes24Url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 2500
      });

      const yTitleMatches = yHtml.matchAll(/class="gd_name"[^>]*>([^<]+)<\/a>/g);
      for (const match of yTitleMatches) {
        const t = match[1].trim();
        if (t && !isNoise(t)) {
          // Improved author extraction for Yes24
          const yAuthorSection = yHtml.match(/class="info_auth"[^>]*>([\s\S]*?)<\/span>/);
          let author = '저자 미상';
          if (yAuthorSection) {
            const firstAuthorLink = yAuthorSection[1].match(/<a[^>]*>([^<]+)<\/a>/);
            author = firstAuthorLink ? firstAuthorLink[1].trim() : yAuthorSection[1].replace(/<[^>]+>/g, '').replace(/저|지음/g, '').trim();
          }

          console.log(`✅ Found on Yes24: ${t} / Author: ${author}`);
          return res.json({
            documents: [{
              title: t,
              authors: [author],
              contents: 'Yes24 검색 결과 자동 입력'
            }]
          });
        }
      }
    } catch (e) {}

    // 3. Aladin (Hardened)
    try {
      const aladinUrl = `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=All&SearchWord=${isbn}`;
      const { data: aHtml } = await axios.get(aladinUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 2500
      });

      // Target Aladin's specific title structure
      const aTitleMatches = aHtml.matchAll(/class="bo3">[^<]*<b>([^<]+)<\/b>/g);
      for (const match of aTitleMatches) {
        const t = match[1].replace(/\[[^\]]+\]/g, '').trim(); 
        if (t && !isNoise(t)) {
          // Improved author extraction for Aladin
          const aAuthorMatches = aHtml.matchAll(/AuthorSearch=[^"]+">([^<]+)<\/a>/g);
          let author = '저자 미상';
          for (const am of aAuthorMatches) {
            const a = am[1].trim();
            if (a && !isNoise(a)) { author = a; break; }
          }
          console.log(`✅ Found on Aladin: ${t} / Author: ${author}`);
          return res.json({
            documents: [{
              title: t,
              authors: [author],
              contents: 'Aladin 검색 결과 자동 입력'
            }]
          });
        }
      }
    } catch (e) {}

    console.log('❌ No valid book data found');
    res.json({ documents: [] });

  } catch (err) {
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// Home Route
app.get('/', (req, res) => {
  res.redirect('/books');
});

// Socket.io Connection
io.on('connection', (socket) => {
  console.log('New client connected');

  // Personal room for notifications
  socket.on('identify', (userId) => {
    socket.join(userId);
    console.log(`User identified and joined personal room: ${userId}`);
  });

  socket.on('joinRoom', (roomId) => {
    socket.join(roomId);
    console.log(`User joined chat room: ${roomId}`);
  });

  socket.on('chatMessage', async (data) => {
    const { roomId, senderId, text } = data;
    
    // Save message to DB
    const newMessage = new Message({
      room: roomId,
      sender: senderId,
      text: text
    });
    await newMessage.save();

    // Get room details to find the recipient
    const room = await ChatRoom.findById(roomId);
    const recipientId = room.buyer.toString() === senderId ? room.seller.toString() : room.buyer.toString();

    // Update last message in room
    await ChatRoom.findByIdAndUpdate(roomId, {
      lastMessage: text,
      updatedAt: Date.now()
    });

    const populatedMsg = await Message.findById(newMessage._id).populate('sender', 'name');

    const messageData = {
      roomId: roomId,
      sender: senderId,
      senderName: populatedMsg.sender.name,
      text: text,
      createdAt: newMessage.createdAt
    };

    // 1. Broadcast to the specific chat room
    io.to(roomId).emit('message', messageData);

    // 2. Broadcast to the recipient's personal room (for Red Dot)
    io.to(recipientId).emit('message', messageData);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
