const express = require('express');
const auth = require('../middlewares/authMiddleware');
const Messages = require('../models/message');

const router = express.Router();

router.get('/:userId', auth, async (req, res) => {
  const messages = await Messages.find({
    $or: [
      { sender: req.userId, receiver: req.params.userId },
      { sender: req.params.userId, receiver: req.userId }
    ]
  }).sort('createdAt');

  res.json(messages);
});

module.exports = router;
