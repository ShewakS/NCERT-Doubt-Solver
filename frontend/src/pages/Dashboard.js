import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { MessageCircle, Upload, BookOpen, Clock, TrendingUp, FileText } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalChats: 0,
    totalDocuments: 0,
    recentSessions: [],
    recentDocuments: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [sessionsRes, documentsRes] = await Promise.all([
        api.get('/chat/sessions'),
        api.get('/upload/my-documents')
      ]);

      setStats({
        totalChats: sessionsRes.data.sessions.length,
        totalDocuments: documentsRes.data.documents.length,
        recentSessions: sessionsRes.data.sessions.slice(0, 5),
        recentDocuments: documentsRes.data.documents.slice(0, 5)
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-6 text-white">
            <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
            <p className="mt-2 text-blue-100">
              Ready to solve some doubts? Grade {user?.grade} • {user?.preferredLanguage}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-6 sm:px-0">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/chat"
              className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
            >
              <div className="flex items-center">
                <MessageCircle className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Start Chatting</h3>
                  <p className="text-sm text-gray-500">Ask questions and get instant answers</p>
                </div>
              </div>
            </Link>

            <Link
              to="/upload"
              className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
            >
              <div className="flex items-center">
                <Upload className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Upload Content</h3>
                  <p className="text-sm text-gray-500">Add NCERT PDFs or images</p>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="px-4 py-6 sm:px-0">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Your Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <div className="flex items-center">
                <MessageCircle className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-2xl font-bold text-gray-900">{stats.totalChats}</p>
                  <p className="text-sm text-gray-500">Chat Sessions</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <div className="flex items-center">
                <FileText className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-2xl font-bold text-gray-900">{stats.totalDocuments}</p>
                  <p className="text-sm text-gray-500">Documents Uploaded</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.recentSessions.reduce((acc, session) => acc + session.messageCount, 0)}
                  </p>
                  <p className="text-sm text-gray-500">Total Messages</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Chat Sessions */}
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Recent Chat Sessions</h3>
              </div>
              <div className="p-6">
                {stats.recentSessions.length > 0 ? (
                  <div className="space-y-4">
                    {stats.recentSessions.map((session, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {session.subject} - Grade {session.grade}
                          </p>
                          <p className="text-xs text-gray-500">{session.lastMessage}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">{formatDate(session.updatedAt)}</p>
                          <p className="text-xs text-blue-600">{session.messageCount} messages</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No chat sessions yet. Start your first conversation!</p>
                )}
              </div>
            </div>

            {/* Recent Documents */}
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Recent Documents</h3>
              </div>
              <div className="p-6">
                {stats.recentDocuments.length > 0 ? (
                  <div className="space-y-4">
                    {stats.recentDocuments.map((doc, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <BookOpen className="h-5 w-5 text-gray-400 mr-3" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{doc.title}</p>
                            <p className="text-xs text-gray-500">
                              {doc.subject} - Grade {doc.grade} - {doc.chapter}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">{formatDate(doc.createdAt)}</p>
                          <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                            doc.isProcessed 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {doc.isProcessed ? 'Processed' : 'Processing'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No documents uploaded yet. Upload your first NCERT content!</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;