const express = require('express');
const aiController = require('../controllers/ai.controller');

const router = express.Router();

// POST /api/v1/ai/fruit-info
router.post('/fruit-info', aiController.getFruitInfo);

// POST /api/v1/ai/chat
router.post('/chat', aiController.chatWithAi);

module.exports = router;
