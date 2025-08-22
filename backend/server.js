const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs').promises;
const PDFParser = require('pdf2json');

const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDFs are allowed'), false);
    }
    cb(null, true);
  },
});

// In-memory storage
let tests = [
  { id: 1, name: 'JEE Main Mock 1', score: 0, accuracy: 0, time: '0h', tags: ['Physics'], questions: [] },
];

let analytics = {
  totalCorrect: 0,
  totalWrong: 0,
  topicBreakdown: {},
};

const tagQuestion = (text) => {
  const keywords = {
    Physics: ['velocity', 'force', 'energy', 'mechanics', 'optics', 'electric', 'magnetic'],
    Chemistry: ['reaction', 'bond', 'molecule', 'organic', 'inorganic', 'salt', 'acid', 'base'],
    Maths: ['equation', 'derivative', 'integral', 'matrix', 'algebra', 'probability', 'geometry'],
  };
  const tags = [];
  for (const [subject, words] of Object.entries(keywords)) {
    if (words.some(word => text.toLowerCase().includes(word))) {
      tags.push(subject);
    }
  }
  return tags.length > 0 ? tags : ['Uncategorized'];
};

const parsePDF = async (filePath) => {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();
    pdfParser.on('pdfParser_dataError', err => reject(new Error('PDF parsing failed: ' + err.parserError)));
    pdfParser.on('pdfParser_dataReady', pdfData => {
      let text = '';
      pdfData.Pages.forEach(page => {
        page.Texts.forEach(textRun => {
          text += decodeURIComponent(textRun.R[0].T) + ' ';
        });
      });

      // Extract simple numbered questions: "1. .... 2. ...."
      const questionRegex = /\d+\.\s+(.+?)(?=\d+\.\s|$)/gs;
      const questions = [];
      let match;
      while ((match = questionRegex.exec(text)) !== null) {
        const questionText = match[1].trim();
        questions.push({
          text: questionText,
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          answer: 'Option A', // placeholder; can be replaced with smarter logic
          tags: tagQuestion(questionText),
        });
      }
      if (questions.length === 0) {
        reject(new Error('No questions found in PDF'));
        return;
      }
      resolve(questions);
    });
    pdfParser.loadPDF(filePath);
  });
};

app.get('/health', (req, res) => res.json({ ok: true }));
app.get('/tests', (req, res) => res.json(tests));
app.get('/analytics', (req, res) => res.json(analytics));

app.post('/upload', upload.single('pdf'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const questions = await parsePDF(req.file.path);
    const newTest = {
      id: tests.length + 1,
      name: `Mock Test ${tests.length + 1}`,
      score: 0,
      accuracy: 0,
      time: '0h',
      tags: [...new Set(questions.flatMap(q => q.tags))],
      questions,
    };
    tests.push(newTest);
    await fs.unlink(req.file.path);
    res.json(newTest);
  } catch (err) {
    next(err);
  }
});

app.post('/submit-test', (req, res) => {
  try {
    const { id, answers, timeTaken } = req.body;
    const test = tests.find(t => t.id === id);
    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }
    let correct = 0;
    test.questions.forEach((q, i) => {
      if (q.answer === answers[i]) correct++;
    });
    const wrong = test.questions.length - correct;
    test.score = correct * 4;
    test.accuracy = test.questions.length ? Math.round((correct / test.questions.length) * 100) : 0;
    const hrs = Math.floor((timeTaken || 0) / 3600);
    const mins = Math.floor(((timeTaken || 0) % 3600) / 60);
    test.time = `${hrs}h ${mins}m`;

    analytics.totalCorrect += correct;
    analytics.totalWrong += wrong;
    test.questions.forEach(q => {
      q.tags.forEach(tag => {
        analytics.topicBreakdown[tag] = (analytics.topicBreakdown[tag] || 0) + 1;
      });
    });

    res.json({ success: true, score: test.score, accuracy: test.accuracy });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Failed to submit test' });
  }
});

// Error handler
app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File too large. Max 10MB' });
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Server error' });
  }
  next();
});

app.listen(port, () => console.log(`Mockthiest backend listening on http://localhost:${port}`));
