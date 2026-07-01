const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/types', reportController.getReportTypes);
router.get('/options', reportController.getReportOptions);
router.get('/templates', reportController.getReportTemplates);
router.post('/templates', reportController.createReportTemplate);
router.put('/templates/:id', reportController.updateReportTemplate);
router.delete('/templates/:id', reportController.deleteReportTemplate);
router.post('/generate', reportController.generateReport);

// Schedules
router.get('/schedules', reportController.getSchedules);
router.post('/schedules', reportController.createSchedule);
router.delete('/schedules/:id', reportController.deleteSchedule);

module.exports = router;
