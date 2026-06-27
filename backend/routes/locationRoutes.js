const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const { authenticateToken } = require('../middleware/auth');

// Protect all location routes
router.use(authenticateToken);

// Country Routes
router.get('/countries', locationController.getCountries);
router.post('/countries', locationController.createCountry);
router.put('/countries/:id', locationController.updateCountry);
router.delete('/countries/:id', locationController.deleteCountry);

// State Routes
router.get('/states', locationController.getStates);
router.post('/states', locationController.createState);
router.put('/states/:id', locationController.updateState);
router.delete('/states/:id', locationController.deleteState);

// District Routes
router.get('/districts', locationController.getDistricts);
router.post('/districts', locationController.createDistrict);
router.put('/districts/:id', locationController.updateDistrict);
router.delete('/districts/:id', locationController.deleteDistrict);

// City Routes
router.get('/cities', locationController.getCities);
router.post('/cities', locationController.createCity);
router.put('/cities/:id', locationController.updateCity);
router.delete('/cities/:id', locationController.deleteCity);

// Area Routes
router.get('/areas', locationController.getAreas);
router.post('/areas', locationController.createArea);
router.put('/areas/:id', locationController.updateArea);
router.delete('/areas/:id', locationController.deleteArea);

module.exports = router;
