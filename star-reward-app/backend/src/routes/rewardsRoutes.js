/**
 * Belohnungs-Routen
 * @module routes/rewardsRoutes
 */

const express = require('express');
const router = express.Router();
const rewardsController = require('../controllers/rewardsController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { createRewardValidation, redeemRewardValidation, uuidParamValidation } = require('../middleware/validation');

// Öffentliche Routen
router.get('/', rewardsController.getAllRewards);
router.get('/:id', uuidParamValidation, rewardsController.getRewardById);

// Authentifizierte Routen
router.post('/redeem', authenticateToken, redeemRewardValidation, rewardsController.redeemReward);
router.get('/my/redemptions', authenticateToken, rewardsController.getMyRedemptions);
router.get('/my/greeting-cards', authenticateToken, rewardsController.getGreetingCards);

// Admin-Routen
router.post('/admin/create', authenticateToken, requireAdmin, createRewardValidation, rewardsController.createReward);
router.put('/admin/:id', authenticateToken, requireAdmin, uuidParamValidation, rewardsController.updateReward);
router.delete('/admin/:id', authenticateToken, requireAdmin, uuidParamValidation, rewardsController.deleteReward);
router.get('/admin/redemptions', authenticateToken, requireAdmin, rewardsController.getAllRedemptions);
router.put('/admin/redemptions/:id', authenticateToken, requireAdmin, rewardsController.updateRedemptionStatus);

module.exports = router;
