const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  chatId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: true
  },
  messageIndex: {
    type: Number,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  rating: {
    type: String,
    enum: ['correct', 'partially_correct', 'incorrect'],
    required: true
  },
  comments: {
    type: String,
    trim: true
  },
  subject: {
    type: String,
    enum: ['mathematics', 'science', 'social_science', 'english', 'hindi']
  },
  grade: {
    type: Number,
    min: 5,
    max: 10
  },
  language: {
    type: String,
    enum: ['english', 'hindi', 'urdu']
  }
}, {
  timestamps: true
});

// Index for analytics
feedbackSchema.index({ rating: 1, subject: 1, grade: 1 });
feedbackSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);