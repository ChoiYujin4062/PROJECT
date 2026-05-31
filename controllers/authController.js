const User = require('../models/User');
const jwt = require('jsonwebtoken');

const authController = {
  // Render Register Page
  renderRegister: (req, res) => {
    res.render('auth/register', { title: '회원가입' });
  },

  // Handle Register
  register: async (req, res) => {
    try {
      const { email, password, name, department } = req.body;
      
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).send('이미 가입된 이메일입니다.');
      }

      const user = new User({ email, password, name, department });
      await user.save();

      res.redirect('/auth/login');
    } catch (err) {
      console.error('❌ Registration Error:', err);
      res.status(500).send(`회원가입 도중 오류가 발생했습니다: ${err.message}`);
    }
  },

  // Render Login Page
  renderLogin: (req, res) => {
    res.render('auth/login', { title: '로그인' });
  },

  // Handle Login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).send('이메일 또는 비밀번호가 일치하지 않습니다.');
      }

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
      res.cookie('token', token, { httpOnly: true });
      res.redirect('/');
    } catch (err) {
      console.error(err);
      res.status(500).send('로그인 도중 오류가 발생했습니다.');
    }
  },

  // Handle Logout
  logout: (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
  }
};

module.exports = authController;
