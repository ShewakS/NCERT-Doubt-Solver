# Multilingual NCERT Doubt Solver

A full-stack web application for solving student doubts based on NCERT textbook content with multilingual support.

## Features

- Upload NCERT PDFs/images
- OCR text extraction
- RAG-based question answering
- Multilingual support (English, Hindi, Urdu)
- Grade and subject-specific retrieval
- Chat interface with citations
- Student feedback system

## Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas
- **Vector DB**: Pinecone
- **OCR**: Tesseract.js
- **AI**: OpenAI GPT API

## Setup Instructions

### Prerequisites

- Node.js (v16+)
- MongoDB Atlas account
- Pinecone account
- OpenAI API key

### Quick Setup (Windows)

1. **Run the setup script**:
```bash
setup.bat
```

2. **Configure environment variables**:
   - Copy `backend/.env.example` to `backend/.env`
   - Copy `frontend/.env.example` to `frontend/.env`
   - Fill in your API keys and database URLs

3. **Start the application**:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

### Manual Setup

1. **Install Dependencies**:
```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

2. **Environment Variables**:

**Backend (.env)**:
```
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ncert-doubt-solver
JWT_SECRET=your-super-secret-jwt-key-here
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_ENVIRONMENT=your-pinecone-environment
PINECONE_INDEX_NAME=ncert-embeddings
OPENAI_API_KEY=your-openai-api-key
```

**Frontend (.env)**:
```
REACT_APP_API_URL=http://localhost:5000/api
```

3. **Setup External Services**:

**MongoDB Atlas**:
- Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
- Get connection string and replace in MONGODB_URI

**Pinecone**:
- Sign up at [Pinecone](https://www.pinecone.io/)
- Create an index named 'ncert-embeddings' with dimension 1536
- Get API key and environment

**OpenAI**:
- Get API key from [OpenAI Platform](https://platform.openai.com/)

4. **Start Development Servers**:
```bash
# Backend (Terminal 1)
cd backend
npm run dev

# Frontend (Terminal 2)
cd frontend
npm start
```

### Usage

1. **Register/Login**:
   - Create account with name, email, grade (5-10), and preferred language
   - Login with credentials

2. **Upload Content**:
   - Go to Upload page
   - Drag & drop or select NCERT PDF/image files
   - Fill metadata: title, subject, grade, chapter, language
   - Files are processed automatically with OCR

3. **Ask Questions**:
   - Go to Chat page
   - Select subject and grade
   - Start typing questions about NCERT content
   - Get AI-powered answers with citations

4. **Provide Feedback**:
   - Rate answers as correct/partially correct/incorrect
   - Help improve the system with your feedback

### API Endpoints

**Authentication**:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

**Upload**:
- `POST /api/upload` - Upload and process files
- `GET /api/upload/status/:documentId` - Check processing status
- `GET /api/upload/my-documents` - Get user's documents

**Chat**:
- `POST /api/chat/start` - Start new chat session
- `POST /api/chat/message` - Send message and get response
- `GET /api/chat/history/:sessionId` - Get chat history
- `GET /api/chat/sessions` - Get user's chat sessions

**Feedback**:
- `POST /api/feedback` - Submit answer feedback
- `GET /api/feedback/analytics` - Get feedback statistics

## Project Structure

```
NCERT Doubt Solver/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── models/         # MongoDB schemas
│   │   │   ├── User.js     # User authentication
│   │   │   ├── Document.js # Uploaded documents
│   │   │   ├── Chat.js     # Chat sessions
│   │   │   └── Feedback.js # User feedback
│   │   ├── routes/         # API endpoints
│   │   │   ├── auth.js     # Authentication routes
│   │   │   ├── upload.js   # File upload & processing
│   │   │   ├── chat.js     # Chat & RAG pipeline
│   │   │   └── feedback.js # Feedback collection
│   │   ├── services/       # Business logic
│   │   │   ├── ocrService.js      # PDF/Image text extraction
│   │   │   ├── embeddingService.js # Vector embeddings
│   │   │   └── ragService.js      # RAG question answering
│   │   ├── middleware/     # Auth & validation
│   │   └── server.js       # Express app setup
│   ├── uploads/           # Uploaded files storage
│   └── package.json       # Dependencies
├── frontend/              # React.js UI
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   │   └── Navbar.js  # Navigation bar
│   │   ├── pages/         # Main pages
│   │   │   ├── Login.js   # User login
│   │   │   ├── Register.js # User registration
│   │   │   ├── Dashboard.js # User dashboard
│   │   │   ├── Chat.js    # Chat interface
│   │   │   └── Upload.js  # File upload
│   │   ├── services/      # API integration
│   │   │   ├── api.js     # Axios client
│   │   │   └── AuthContext.js # Authentication state
│   │   └── App.js         # Main app component
│   ├── public/           # Static assets
│   └── package.json      # Dependencies
├── setup.bat             # Windows setup script
└── README.md            # Documentation
```

## Features Implemented

✅ **Core Features**:
- User authentication (register/login)
- File upload (PDF/images) with metadata
- OCR text extraction (Tesseract.js)
- Text chunking and vector embeddings (OpenAI)
- Vector storage and search (Pinecone)
- RAG-based question answering
- Multilingual support (English, Hindi, Urdu)
- Chat interface with citations
- User feedback collection
- Response time tracking
- Confidence scoring

✅ **Technical Features**:
- RESTful API with Express.js
- MongoDB Atlas integration
- JWT authentication
- File upload with Multer
- React.js frontend with Tailwind CSS
- Responsive mobile-friendly design
- Error handling and validation
- Security middleware (helmet, rate limiting)
- Background file processing

## Performance

- **Target Response Time**: < 3-5 seconds ✅
- **File Upload**: Up to 50MB per file ✅
- **Concurrent Users**: Scalable with MongoDB Atlas ✅
- **Vector Search**: Optimized with Pinecone ✅

## Troubleshooting

**Common Issues**:

1. **MongoDB Connection Error**:
   - Check MONGODB_URI in .env
   - Ensure IP whitelist in MongoDB Atlas
   - Verify username/password

2. **Pinecone API Error**:
   - Verify API key and environment
   - Ensure index 'ncert-embeddings' exists with dimension 1536

3. **OpenAI API Error**:
   - Check API key validity
   - Ensure sufficient credits

4. **File Upload Issues**:
   - Check file size (max 50MB)
   - Ensure supported formats (PDF, PNG, JPG, JPEG)
   - Verify uploads/ directory permissions

5. **OCR Not Working**:
   - Install Tesseract dependencies if needed
   - Check image quality and resolution

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the API documentation

---

**Built with ❤️ for NCERT students**