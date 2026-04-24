const express = require('express');
const Withdrawal = require('../models/Withdrawal');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get user transactions
router.get('/transactions', auth, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Request withdrawal
router.post('/withdraw', auth, async (req, res) => {
  const { amount, walletAddress } = req.body;
  try {
    const user = await User.findById(req.user.id);
    if (user.balance < amount || amount < 10) return res.status(400).json({ message: 'Insufficient balance or below minimum' });

    const withdrawal = new Withdrawal({ user: req.user.id, amount, walletAddress });
    await withdrawal.save();
    res.status(201).json({ message: 'Withdrawal requested' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user withdrawals
router.get('/withdrawals', auth, async (req, res) => {
  try {
    const withdrawals = await Withdrawal.find({ user: req.user.id });
    res.json(withdrawals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: get all withdrawals
router.get('/admin/withdrawals', auth, adminAuth, async (req, res) => {
  try {
    const withdrawals = await Withdrawal.find().populate('user');
    res.json(withdrawals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: approve/reject withdrawal
router.put('/admin/withdrawal/:id', auth, adminAuth, async (req, res) => {
  const { status } = req.body;
  try {
    const withdrawal = await Withdrawal.findById(req.params.id).populate('user');
    if (!withdrawal) return res.status(404).json({ message: 'Withdrawal not found' });

    withdrawal.status = status;
    withdrawal.reviewedBy = req.user.id;
    withdrawal.reviewedAt = new Date();
    await withdrawal.save();

    if (status === 'approved') {
      // Deduct balance
      await User.findByIdAndUpdate(withdrawal.user._id, { $inc: { balance: -withdrawal.amount } });
      // Add transaction
      const transaction = new Transaction({
        user: withdrawal.user._id,
        type: 'withdrawal',
        amount: -withdrawal.amount,
        description: `Withdrawal to ${withdrawal.walletAddress}`,
      });
      await transaction.save();
    }

    res.json({ message: 'Withdrawal updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: get all users
router.get('/admin/users', auth, adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;