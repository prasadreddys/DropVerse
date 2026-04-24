const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  const { username, email, password, referralCode } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    let referredBy = null;
    if (referralCode) {
      const referrer = await User.findOne({ referralCode });
      if (referrer) referredBy = referrer._id;
    }
    const user = new User({ username, email, password: hashedPassword, referralCode: username + Math.random().toString(36).substr(2, 9), referredBy });
    await user.save();

    // Referral reward
    if (referredBy) {
      await User.findByIdAndUpdate(referredBy, { $inc: { balance: 0.01 } }); // $0.01 reward
      const transaction = new Transaction({
        user: referredBy,
        type: 'referral',
        amount: 0.01,
        description: `Referral reward for ${username}`,
      });
      await transaction.save();
    }

    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id, isAdmin: user.isAdmin }, process.env.JWT_SECRET || 'secret');
    res.json({ token, user: { id: user._id, username: user.username, balance: user.balance, referralCode: user.referralCode } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;