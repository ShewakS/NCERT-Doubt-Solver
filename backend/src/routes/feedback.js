const express = require('express');
const auth = require('../middleware/auth');
const Feedback = require('../models/Feedback');
const Chat = require('../models/Chat');

const router = express.Router();

// Submit feedback for an answer
router.post('/', auth, async (req, res) => {
  try {
    const { 
      sessionId, 
      messageIndex, 
      rating, 
      comments 
    } = req.body;

    if (!sessionId || messageIndex === undefined || !rating) {
      return res.status(400).json({ error: 'Session ID, message index, and rating are required' });
    }

    // Find the chat and message
    const chat = await Chat.findOne({
      userId: req.user._id,
      sessionId
    });

    if (!chat) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    if (messageIndex >= chat.messages.length || messageIndex < 0) {
      return res.status(400).json({ error: 'Invalid message index' });
    }

    const message = chat.messages[messageIndex];
    const previousMessage = messageIndex > 0 ? chat.messages[messageIndex - 1] : null;

    if (message.type !== 'assistant') {
      return res.status(400).json({ error: 'Can only provide feedback for assistant messages' });
    }

    if (!previousMessage || previousMessage.type !== 'user') {
      return res.status(400).json({ error: 'No corresponding user question found' });
    }

    // Create feedback record
    const feedback = new Feedback({
      userId: req.user._id,
      chatId: chat._id,
      messageIndex,
      question: previousMessage.content,
      answer: message.content,
      rating,
      comments: comments || '',
      subject: chat.subject,
      grade: chat.grade,
      language: message.language
    });

    await feedback.save();

    res.status(201).json({
      message: 'Feedback submitted successfully',
      feedbackId: feedback._id
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get feedback analytics (for admin/evaluation)
router.get('/analytics', auth, async (req, res) => {
  try {
    const { subject, grade, language, startDate, endDate } = req.query;

    // Build filter
    const filter = { userId: req.user._id };
    if (subject) filter.subject = subject;
    if (grade) filter.grade = parseInt(grade);
    if (language) filter.language = language;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Get feedback statistics
    const totalFeedback = await Feedback.countDocuments(filter);
    
    const ratingStats = await Feedback.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      }
    ]);

    const subjectStats = await Feedback.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$subject',
          count: { $sum: 1 },
          avgRating: { $avg: { $cond: [
            { $eq: ['$rating', 'correct'] }, 3,
            { $cond: [{ $eq: ['$rating', 'partially_correct'] }, 2, 1] }
          ]}}
        }
      }
    ]);

    res.json({
      totalFeedback,
      ratingDistribution: ratingStats,
      subjectPerformance: subjectStats
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent feedback
router.get('/recent', auth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const recentFeedback = await Feedback.find({ userId: req.user._id })
      .select('question answer rating comments subject grade language createdAt')
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ feedback: recentFeedback });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;