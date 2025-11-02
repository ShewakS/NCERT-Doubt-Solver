import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAuth } from '../services/AuthContext';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { Upload as UploadIcon, FileText, Image, CheckCircle, AlertCircle, X } from 'lucide-react';

const Upload = () => {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState([]);

  const subjects = [
    { value: 'mathematics', label: 'Mathematics' },
    { value: 'science', label: 'Science' },
    { value: 'social_science', label: 'Social Science' },
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'Hindi' }
  ];

  const grades = [5, 6, 7, 8, 9, 10];
  const languages = [
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'हिंदी (Hindi)' },
    { value: 'urdu', label: 'اردو (Urdu)' }
  ];

  const onDrop = useCallback((acceptedFiles) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      title: file.name.replace(/\.[^/.]+$/, ""),
      subject: '',
      grade: user?.grade || '',
      chapter: '',
      language: user?.preferredLanguage || 'english',
      status: 'pending'
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
  }, [user]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    maxSize: 50 * 1024 * 1024 // 50MB
  });

  const updateFileMetadata = (fileId, field, value) => {
    setFiles(prev => prev.map(f => 
      f.id === fileId ? { ...f, [field]: value } : f
    ));
  };

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const uploadFiles = async () => {
    if (files.length === 0) return;

    // Validate all files have required metadata
    const invalidFiles = files.filter(f => 
      !f.title || !f.subject || !f.grade || !f.chapter || !f.language
    );

    if (invalidFiles.length > 0) {
      alert('Please fill in all required fields for each file');
      return;
    }

    setUploading(true);
    const results = [];

    for (const fileData of files) {
      try {
        const formData = new FormData();
        formData.append('file', fileData.file);
        formData.append('title', fileData.title);
        formData.append('subject', fileData.subject);
        formData.append('grade', fileData.grade);
        formData.append('chapter', fileData.chapter);
        formData.append('language', fileData.language);

        const response = await api.post('/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        results.push({
          fileName: fileData.file.name,
          status: 'success',
          message: response.data.message,
          documentId: response.data.documentId
        });

      } catch (error) {
        results.push({
          fileName: fileData.file.name,
          status: 'error',
          message: error.response?.data?.error || 'Upload failed'
        });
      }
    }

    setUploadResults(results);
    setFiles([]);
    setUploading(false);
  };

  const getFileIcon = (file) => {
    if (file.type === 'application/pdf') {
      return <FileText className="h-8 w-8 text-red-500" />;
    }
    return <Image className="h-8 w-8 text-blue-500" />;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Upload NCERT Content</h1>
          <p className="mt-2 text-sm text-gray-600">
            Upload PDF files or images of NCERT textbook pages to build your knowledge base
          </p>
        </div>

        {/* Upload Results */}
        {uploadResults.length > 0 && (
          <div className="mb-6 space-y-2">
            {uploadResults.map((result, index) => (
              <div
                key={index}
                className={`p-4 rounded-md flex items-center ${
                  result.status === 'success' 
                    ? 'bg-green-50 border border-green-200' 
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                {result.status === 'success' ? (
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-500 mr-3" />
                )}
                <div>
                  <p className={`text-sm font-medium ${
                    result.status === 'success' ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {result.fileName}
                  </p>
                  <p className={`text-xs ${
                    result.status === 'success' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {result.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* File Drop Zone */}
        <div className="mb-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <input {...getInputProps()} />
            <UploadIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            {isDragActive ? (
              <p className="text-blue-600">Drop the files here...</p>
            ) : (
              <div>
                <p className="text-gray-600 mb-2">
                  Drag & drop files here, or click to select files
                </p>
                <p className="text-sm text-gray-500">
                  Supports PDF and image files (PNG, JPG, JPEG) up to 50MB
                </p>
              </div>
            )}
          </div>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Files to Upload</h3>
            <div className="space-y-4">
              {files.map((fileData) => (
                <div key={fileData.id} className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      {getFileIcon(fileData.file)}
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{fileData.file.name}</p>
                        <p className="text-xs text-gray-500">
                          {(fileData.file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(fileData.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Title *
                      </label>
                      <input
                        type="text"
                        value={fileData.title}
                        onChange={(e) => updateFileMetadata(fileData.id, 'title', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Document title"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Subject *
                      </label>
                      <select
                        value={fileData.subject}
                        onChange={(e) => updateFileMetadata(fileData.id, 'subject', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Subject</option>
                        {subjects.map(subject => (
                          <option key={subject.value} value={subject.value}>
                            {subject.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Grade *
                      </label>
                      <select
                        value={fileData.grade}
                        onChange={(e) => updateFileMetadata(fileData.id, 'grade', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Grade</option>
                        {grades.map(grade => (
                          <option key={grade} value={grade}>Grade {grade}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Chapter *
                      </label>
                      <input
                        type="text"
                        value={fileData.chapter}
                        onChange={(e) => updateFileMetadata(fileData.id, 'chapter', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Chapter name/number"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Language *
                      </label>
                      <select
                        value={fileData.language}
                        onChange={(e) => updateFileMetadata(fileData.id, 'language', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {languages.map(lang => (
                          <option key={lang.value} value={lang.value}>
                            {lang.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={uploadFiles}
                disabled={uploading || files.length === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <UploadIcon className="h-4 w-4 mr-2" />
                    Upload Files
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Upload Instructions:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Upload clear, high-quality images or PDF files of NCERT textbook pages</li>
            <li>• Fill in all required metadata fields for better search and retrieval</li>
            <li>• Files will be processed automatically using OCR for text extraction</li>
            <li>• Processing may take a few minutes depending on file size and content</li>
            <li>• You can start asking questions once processing is complete</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Upload;