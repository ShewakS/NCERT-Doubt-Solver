const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const Document = require('../models/Document');
const ocrService = require('../services/ocrService');
const embeddingService = require('../services/embeddingService');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});

// Upload and process document
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { title, subject, grade, chapter, language } = req.body;

    // Validate required fields
    if (!title || !subject || !grade || !chapter || !language) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const filePath = req.file.path;
    const fileType = path.extname(req.file.originalname).toLowerCase() === '.pdf' ? 'pdf' : 'image';

    // Create document record
    const document = new Document({
      title,
      subject,
      grade: parseInt(grade),
      chapter,
      language,
      filePath,
      fileType,
      extractedText: '',
      uploadedBy: req.user._id
    });

    await document.save();

    // Process file asynchronously
    processDocument(document._id, filePath, fileType, {
      subject,
      grade: parseInt(grade),
      language,
      chapter
    });

    res.status(201).json({
      message: 'File uploaded successfully. Processing in background.',
      documentId: document._id
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get upload status
router.get('/status/:documentId', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId);
    
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({
      isProcessed: document.isProcessed,
      processingError: document.processingError,
      title: document.title,
      subject: document.subject,
      grade: document.grade
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's uploaded documents
router.get('/my-documents', auth, async (req, res) => {
  try {
    const documents = await Document.find({ uploadedBy: req.user._id })
      .select('title subject grade chapter language isProcessed createdAt')
      .sort({ createdAt: -1 });

    res.json({ documents });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Background processing function
async function processDocument(documentId, filePath, fileType, metadata) {
  try {
    const document = await Document.findById(documentId);
    if (!document) return;

    // Extract text
    let extractedText;
    if (fileType === 'pdf') {
      const result = await ocrService.extractFromPDF(filePath);
      extractedText = result.text;
    } else {
      const result = await ocrService.extractFromImage(filePath);
      extractedText = result.text;
    }

    // Clean text
    extractedText = ocrService.cleanText(extractedText);

    // Chunk text
    const chunks = embeddingService.chunkText(extractedText);

    // Store embeddings
    await embeddingService.storeEmbeddings(documentId, chunks, metadata);

    // Update document
    document.extractedText = extractedText;
    document.chunks = chunks.map((chunk, index) => ({
      text: chunk.text,
      startPage: 1, // Simplified for now
      endPage: 1
    }));
    document.isProcessed = true;
    
    await document.save();

    console.log(`Document ${documentId} processed successfully`);

  } catch (error) {
    console.error(`Error processing document ${documentId}:`, error);
    
    // Update document with error
    await Document.findByIdAndUpdate(documentId, {
      processingError: error.message,
      isProcessed: false
    });
  }
}

module.exports = router;