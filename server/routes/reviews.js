const express = require('express');
const { body, validationResult } = require('express-validator');
const dataStore = require('../services/dataStore');
const supplierAuth = require('../middleware/auth');
const customerAuth = require('../middleware/customerAuth');

const router = express.Router();

// @route   GET /api/reviews/supplier/:supplierId
// @desc    Public reviews for a Chakki mill
router.get('/supplier/:supplierId', async (req, res) => {
  try {
    const reviews = await dataStore.findReviewsBySupplier(req.params.supplierId);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load reviews' });
  }
});

// @route   GET /api/reviews/my-reviews
// @desc    Reviews received by the logged-in mill owner
router.get('/my-reviews', supplierAuth, async (req, res) => {
  try {
    const reviews = await dataStore.findReviewsBySupplier(req.supplier._id);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load reviews' });
  }
});

// @route   POST /api/reviews
// @desc    Customer posts a review for a Chakki mill
router.post(
  '/',
  [
    customerAuth,
    body('supplierId').notEmpty().withMessage('supplierId is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().isString().isLength({ max: 500 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const review = await dataStore.createReview({
      supplierId: req.body.supplierId,
      customerId: req.customer._id,
      rating: Number(req.body.rating),
      comment: String(req.body.comment || '').trim(),
    });
    res.status(201).json(review);
  }
);

// @route   PUT /api/reviews/:id/reply
// @desc    Mill owner replies to a customer review
router.put(
  '/:id/reply',
  [supplierAuth, body('reply').trim().notEmpty().withMessage('Reply text is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const updated = await dataStore.replyToReview(req.params.id, req.supplier._id, req.body.reply.trim());
    if (!updated) return res.status(404).json({ message: 'Review not found' });
    res.json(updated);
  }
);

module.exports = router;
