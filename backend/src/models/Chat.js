const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true
  },
  messages: [{
    type: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    language: {
      type: String,
      enum: ['english', 'hindi', 'urdu']
    },
    citations: [{
      documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document'
      },
      chunkIndex: Number,
      relevanceScore: Number,
      text: String
    }],
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  subject: {
    type: String,
    enum: ['mathematics', 'science', 'social_science', 'english', 'hindi']
  },
  grade: {
    type: Number,
    min: 5,
    max: 10
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient querying
chatSchema.index({ userId: 1, sessionId: 1 });
chatSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Chat', chatSchema);