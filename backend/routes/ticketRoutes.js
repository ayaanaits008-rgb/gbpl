const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads/tickets directory exists
const ticketUploadDir = path.join(__dirname, '../uploads/tickets');
if (!fs.existsSync(ticketUploadDir)) {
  fs.mkdirSync(ticketUploadDir, { recursive: true });
}

// Multer configuration for ticket attachments
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/tickets/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and PDF allowed.'));
    }
  }
});

router.use(authenticateToken);

// --- MASTER DATA ROUTES (MUST BE BEFORE /:id ROUTES) ---
router.get('/masters/categories', ticketController.getCategories);
router.get('/masters/types', ticketController.getTypes);
router.get('/masters/priorities', ticketController.getPriorities);
router.get('/masters/statuses', ticketController.getStatuses);

// --- TICKET ROUTES ---
router.get('/', ticketController.getTickets);
router.get('/:id', ticketController.getTicketById);
router.post('/', ticketController.createTicket);
router.put('/:id', ticketController.updateTicket);
router.delete('/:id', ticketController.deleteTicket);

// --- ATTACHMENT ROUTES ---
router.post('/:id/attachments', upload.single('file'), ticketController.uploadAttachment);
router.delete('/:ticketId/attachments/:attachmentId', ticketController.deleteAttachment);

module.exports = router;
