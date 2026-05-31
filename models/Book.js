const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    required: true,
    enum: ['인문융합자율학부', '사회융합자율학부', '미디어콘텐츠융합자율학부', 'IT융합자율학부']
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  professor: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    trim: true
  },
  images: [{
    type: String // URL or path to the image
  }],
  condition: {
    writingMarks: { type: String, enum: ['상', '중', '하'], required: true },
    hasName: { type: Boolean, required: true },
    damage: { type: String, enum: ['없음', '약간', '심함'], required: true }
  },
  type: {
    type: String,
    enum: ['판매', '대여'],
    required: true
  },
  rentalOptions: {
    deposit: { type: Number },
    period: { type: String } // e.g., '학기', '시험기간'
  },
  status: {
    type: String,
    enum: ['판매중', '거래중', '판매완료'],
    default: '판매중'
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Book', bookSchema);
