const express = require('express');
const auth = require('../middlewares/authMiddleware');
const User = require('../models/users');

const router = express.Router();

// Get current user
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('username email');
  res.json(user);
});

// Get all other users
router.get('/', auth, async (req, res) => {
  const users = await User.find({ _id: { $ne: req.userId } })
    .select('username online');
  res.json(users);
});

module.exports = router;
