const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true,
    enum: ['mathematics', 'science', 'social_science', 'english', 'hindi']
  },
  grade: {
    type: Number,
    required: true,
    min: 5,
    max: 10
  },
  chapter: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true,
    enum: ['english', 'hindi', 'urdu']
  },
  filePath: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['pdf', 'image'],
    required: true
  },
  extractedText: {
    type: String,
    required: true
  },
  chunks: [{
    text: String,
    startPage: Number,
    endPage: Number,
    embedding: [Number] // Vector embeddings
  }],
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isProcessed: {
    type: Boolean,
    default: false
  },
  processingError: String
}, {
  timestamps: true
});

// Index for efficient searching
documentSchema.index({ subject: 1, grade: 1, language: 1 });
documentSchema.index({ 'chunks.text': 'text' });

module.exports = mongoose.model('Document', documentSchema);