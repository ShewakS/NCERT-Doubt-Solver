import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../services/AuthContext';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { Send, ThumbsUp, ThumbsDown, Meh, BookOpen, Clock } from 'lucide-react';

const Chat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState(user?.grade || '');
  const messagesEndRef = useRef(null);

  const subjects = [
    { value: 'mathematics', label: 'Mathematics' },
    { value: 'science', label: 'Science' },
    { value: 'social_science', label: 'Social Science' },
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'Hindi' }
  ];

  const grades = [5, 6, 7, 8, 9, 10];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const startNewSession = async () => {
    if (!subject || !grade) {
      alert('Please select subject and grade first');
      return;
    }

    try {
      const response = await api.post('/chat/start', { subject, grade });
      setSessionId(response.data.sessionId);
      setMessages([]);
    } catch (error) {
      console.error('Failed to start chat session:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;
    if (!sessionId) {
      await startNewSession();
      return;
    }

    const userMessage = {
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await api.post('/chat/message', {
        sessionId,
        message: inputMessage,
        subject,
        grade,
        language: user?.preferredLanguage
      });

      const assistantMessage = {
        type: 'assistant',
        content: response.data.message,
        citations: response.data.citations,
        confidence: response.data.confidence,
        responseTime: response.data.responseTime,
        messageIndex: response.data.messageIndex,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = {
        type: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async (messageIndex, rating) => {
    try {
      await api.post('/feedback', {
        sessionId,
        messageIndex,
        rating
      });
      
      // Update message to show feedback submitted
      setMessages(prev => prev.map((msg, idx) => 
        idx === messageIndex ? { ...msg, feedbackSubmitted: rating } : msg
      ));
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Chat Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Subject:</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Subject</option>
                {subjects.map(subj => (
                  <option key={subj.value} value={subj.value}>{subj.label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Grade:</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Grade</option>
                {grades.map(g => (
                  <option key={g} value={g}>Grade {g}</option>
                ))}
              </select>
            </div>

            <button
              onClick={startNewSession}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              New Session
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col h-96">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Start a conversation by asking a question about your NCERT textbook!</p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    
                    {message.type === 'assistant' && (
                      <div className="mt-2">
                        {/* Citations */}
                        {message.citations && message.citations.length > 0 && (
                          <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                            <p className="font-medium text-gray-700 mb-1">Sources:</p>
                            {message.citations.map((citation, idx) => (
                              <p key={idx} className="text-gray-600">
                                • {citation.chapter} (Score: {citation.relevanceScore?.toFixed(2)})
                              </p>
                            ))}
                          </div>
                        )}

                        {/* Response Time & Confidence */}
                        {message.responseTime && (
                          <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                            <span className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {message.responseTime}ms
                            </span>
                            <span className={`px-2 py-1 rounded ${
                              message.confidence === 'high' ? 'bg-green-100 text-green-700' :
                              message.confidence === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {message.confidence} confidence
                            </span>
                          </div>
                        )}

                        {/* Feedback Buttons */}
                        {message.messageIndex !== undefined && !message.feedbackSubmitted && (
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="text-xs text-gray-500">Was this helpful?</span>
                            <button
                              onClick={() => submitFeedback(message.messageIndex, 'correct')}
                              className="p-1 text-green-600 hover:bg-green-100 rounded"
                            >
                              <ThumbsUp className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => submitFeedback(message.messageIndex, 'partially_correct')}
                              className="p-1 text-yellow-600 hover:bg-yellow-100 rounded"
                            >
                              <Meh className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => submitFeedback(message.messageIndex, 'incorrect')}
                              className="p-1 text-red-600 hover:bg-red-100 rounded"
                            >
                              <ThumbsDown className="h-3 w-3" />
                            </button>
                          </div>
                        )}

                        {message.feedbackSubmitted && (
                          <p className="text-xs text-gray-500 mt-2">
                            Thank you for your feedback! ({message.feedbackSubmitted})
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg px-4 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex space-x-2">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question about your NCERT textbook..."
                className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows="2"
                disabled={loading}
              />
              <button
                onClick={sendMessage}
                disabled={loading || !inputMessage.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;