const express = require('express');
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({ isActive: true });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit task
router.post('/submit', auth, async (req, res) => {
  const { taskId, proofUrl } = req.body;
  try {
    // Check if already submitted
    const existing = await Submission.findOne({ user: req.user.id, task: taskId });
    if (existing) return res.status(400).json({ message: 'Already submitted' });

    const submission = new Submission({ user: req.user.id, task: taskId, proofUrl });
    await submission.save();
    res.status(201).json({ message: 'Submission created' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user submissions
router.get('/submissions', auth, async (req, res) => {
  try {
    const submissions = await Submission.find({ user: req.user.id }).populate('task');
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: approve/reject submission
router.put('/submission/:id', auth, adminAuth, async (req, res) => {
  const { status } = req.body;
  try {
    const submission = await Submission.findById(req.params.id).populate('task user');
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    submission.status = status;
    submission.reviewedBy = req.user.id;
    submission.reviewedAt = new Date();
    await submission.save();

    if (status === 'approved') {
      // Update balance
      await User.findByIdAndUpdate(submission.user._id, { $inc: { balance: submission.task.reward } });
      // Add transaction
      const transaction = new Transaction({
        user: submission.user._id,
        type: 'reward',
        amount: submission.task.reward,
        description: `Reward for ${submission.task.title}`,
      });
      await transaction.save();
    }

    res.json({ message: 'Submission updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: get all submissions
router.get('/admin/submissions', auth, adminAuth, async (req, res) => {
  try {
    const submissions = await Submission.find().populate('task user');
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: add task
router.post('/admin', auth, adminAuth, async (req, res) => {
  const { title, description, type, reward } = req.body;
  try {
    const task = new Task({ title, description, type, reward });
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: edit task
router.put('/admin/:id', auth, adminAuth, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: delete task
router.delete('/admin/:id', auth, adminAuth, async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;