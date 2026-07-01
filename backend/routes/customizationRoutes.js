const express = require('express');
const router = express.Router();
const customizationController = require('../controllers/customizationController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/layouts', customizationController.getLayouts);
router.post('/layouts', customizationController.createLayout);
router.put('/layouts/:id', customizationController.updateLayout);
router.delete('/layouts/:id', customizationController.deleteLayout);
router.put('/layouts/:id/default', customizationController.setDefaultLayout);

router.post('/preview', customizationController.previewReport);

module.exports = router;
