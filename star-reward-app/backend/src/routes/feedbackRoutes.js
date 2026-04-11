/**
 * Feedback-Routen
 * @module routes/feedbackRoutes
 */

const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { feedbackValidation, uuidParamValidation } = require('../middleware/validation');

// Öffentliche Routen (für anonymes Feedback)
router.get('/categories', feedbackController.getCategories);
router.post('/', feedbackValidation, feedbackController.submitFeedback);

// Admin-Routen
router.get('/admin', authenticateToken, requireAdmin, feedbackController.getAllFeedback);
router.get('/admin/:id', authenticateToken, requireAdmin, uuidParamValidation, feedbackController.getFeedbackById);
router.put('/admin/:id/read', authenticateToken, requireAdmin, uuidParamValidation, feedbackController.markAsRead);
router.put('/admin/mark-all-read', authenticateToken, requireAdmin, feedbackController.markAllAsRead);
router.delete('/admin/:id', authenticateToken, requireAdmin, uuidParamValidation, feedbackController.deleteFeedback);

module.exports = router;
