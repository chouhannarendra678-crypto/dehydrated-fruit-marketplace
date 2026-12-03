const express = require('express');
const {
  getWishlist,
  toggleWishlistItem,
  removeWishlistItem,
  clearWishlist,
  syncGuestWishlist,
} = require('../controllers/wishlist.controller');
const authenticate = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.route('/')
  .get(getWishlist)
  .delete(clearWishlist);

router.post('/toggle', toggleWishlistItem);
router.post('/sync', syncGuestWishlist);
router.delete('/:productId', removeWishlistItem);

module.exports = router;
