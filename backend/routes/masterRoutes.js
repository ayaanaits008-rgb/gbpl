const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

const masterController = require('../controllers/masterController');
const { authenticateToken } = require('../middleware/auth');

// All master routes should require authentication
router.use(authenticateToken);

// Bank Routes
router.get('/banks', masterController.getBanks);
router.post('/banks', masterController.createBank);
router.put('/banks/:id', masterController.updateBank);
router.delete('/banks/:id', masterController.deleteBank);

// Document Category Routes
router.get('/doc-categories', masterController.getDocumentCategories);
router.post('/doc-categories', upload.single('document_file'), masterController.createDocumentCategory);
router.put('/doc-categories/:id', upload.single('document_file'), masterController.updateDocumentCategory);
router.delete('/doc-categories/:id', masterController.deleteDocumentCategory);

// Document Head Routes
router.get('/doc-heads', masterController.getDocumentHeads);
router.post('/doc-heads', masterController.createDocumentHead);
router.put('/doc-heads/:id', masterController.updateDocumentHead);
router.delete('/doc-heads/:id', masterController.deleteDocumentHead);

// GST Routes
router.get('/gst', masterController.getGSTs);
router.post('/gst', masterController.createGST);
router.put('/gst/:id', masterController.updateGST);
router.delete('/gst/:id', masterController.deleteGST);

// Salutation Routes
router.get('/salutations', masterController.getSalutations);
router.post('/salutations', masterController.createSalutation);
router.put('/salutations/:id', masterController.updateSalutation);
router.delete('/salutations/:id', masterController.deleteSalutation);

module.exports = router;
