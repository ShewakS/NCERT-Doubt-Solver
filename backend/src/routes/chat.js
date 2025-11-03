const express = require('express');
const { v4: uuidv4 } = require('uuid');
const auth = require('../middleware/auth');
const Chat = require('../models/Chat');
const ragService = require('../services/ragService');

const router = express.Router();

// Start new chat session
router.post('/start', auth, async (req, res) => {
  try {
    const { subject, grade } = req.body;

    const sessionId = uuidv4();
    
    const chat = new Chat({
      userId: req.user._id,
      sessionId,
      subject,
      grade: parseInt(grade),
      messages: []
    });

    await chat.save();

    res.status(201).json({
      sessionId,
      chatId: chat._id,
      message: 'Chat session started'
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send message and get response
router.post('/message', auth, async (req, res) => {
  try {
    const { sessionId, message, subject, grade, language } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: 'Session ID and message are required' });
    }

    // Find or create chat session
    let chat = await Chat.findOne({ 
      userId: req.user._id, 
      sessionId,
      isActive: true 
    });

    if (!chat) {
      chat = new Chat({
        userId: req.user._id,
        sessionId,
        subject,
        grade: parseInt(grade),
        messages: []
      });
    }

    // Add user message
    const userMessage = {
      type: 'user',
      content: message,
      language: language || ragService.detectLanguage(message),
      timestamp: new Date()
    };

    chat.messages.push(userMessage);

    // Generate AI response
    const startTime = Date.now();
    
    const ragResponse = await ragService.generateAnswer(
      message,
      subject || chat.subject,
      grade || chat.grade,
      language
    );

    const responseTime = Date.now() - startTime;

    // Add assistant message
    const assistantMessage = {
      type: 'assistant',
      content: ragResponse.answer,
      language: ragResponse.language,
      citations: ragResponse.citations,
      timestamp: new Date()
    };

    chat.messages.push(assistantMessage);
    
    // Update chat metadata
    if (subject) chat.subject = subject;
    if (grade) chat.grade = parseInt(grade);

    await chat.save();

    res.json({
      message: ragResponse.answer,
      citations: ragResponse.citations,
      language: ragResponse.language,
      confidence: ragResponse.confidence,
      responseTime,
      messageIndex: chat.messages.length - 1
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

// Get chat history
router.get('/history/:sessionId', auth, async (req, res) => {
  try {
    const chat = await Chat.findOne({
      userId: req.user._id,
      sessionId: req.params.sessionId
    }).populate('messages.citations.documentId', 'title chapter');

    if (!chat) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    res.json({
      sessionId: chat.sessionId,
      subject: chat.subject,
      grade: chat.grade,
      messages: chat.messages,
      createdAt: chat.createdAt
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's chat sessions
router.get('/sessions', auth, async (req, res) => {
  try {
    const chats = await Chat.find({ 
      userId: req.user._id,
      isActive: true 
    })
    .select('sessionId subject grade messages createdAt updatedAt')
    .sort({ updatedAt: -1 })
    .limit(20);

    const sessions = chats.map(chat => ({
      sessionId: chat.sessionId,
      subject: chat.subject,
      grade: chat.grade,
      messageCount: chat.messages.length,
      lastMessage: chat.messages.length > 0 ? 
        chat.messages[chat.messages.length - 1].content.substring(0, 100) + '...' : 
        'No messages',
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt
    }));

    res.json({ sessions });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete chat session
router.delete('/session/:sessionId', auth, async (req, res) => {
  try {
    const result = await Chat.findOneAndUpdate(
      { 
        userId: req.user._id, 
        sessionId: req.params.sessionId 
      },
      { isActive: false }
    );

    if (!result) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    res.json({ message: 'Chat session deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;