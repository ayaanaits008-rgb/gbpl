const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

// 1. Bandwidth Routes
router.get('/bandwidths', productController.getBandwidths);
router.post('/bandwidths', productController.createBandwidth);
router.put('/bandwidths/:id', productController.updateBandwidth);
router.delete('/bandwidths/:id', productController.deleteBandwidth);

// 2. Provider Routes
router.get('/providers', productController.getProviders);
router.post('/providers', productController.createProvider);
router.put('/providers/:id', productController.updateProvider);
router.delete('/providers/:id', productController.deleteProvider);

// 3. Plan Routes
router.get('/plans', productController.getPlans);
router.post('/plans', productController.createPlan);
router.put('/plans/:id', productController.updatePlan);
router.delete('/plans/:id', productController.deletePlan);

// 4. Add-on Charges Routes
router.get('/addons', productController.getAddonCharges);
router.post('/addons', productController.createAddonCharge);
router.put('/addons/:id', productController.updateAddonCharge);
router.delete('/addons/:id', productController.deleteAddonCharge);

// 5. Discount Coupon Routes
router.get('/coupons', productController.getDiscountCoupons);
router.post('/coupons', productController.createDiscountCoupon);
router.put('/coupons/:id', productController.updateDiscountCoupon);
router.delete('/coupons/:id', productController.deleteDiscountCoupon);

// 6. Note Head Routes
router.get('/noteheads', productController.getNoteHeads);
router.post('/noteheads', productController.createNoteHead);
router.put('/noteheads/:id', productController.updateNoteHead);
router.delete('/noteheads/:id', productController.deleteNoteHead);

module.exports = router;
