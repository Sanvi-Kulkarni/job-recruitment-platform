const express = require('express');
const router = express.Router();
const { auth, roleAuthorize } = require('../middleware/auth');
const Job = require('../models/job');

// Create a new job (employers only)
router.post('/', auth, roleAuthorize(['employer']), async (req, res) => {
  try {
    const { title, description, requirements, location, industry, skills } = req.body;
    const job = new Job({
      employer: req.user.userId,
      title,
      description,
      requirements,
      location,
      industry,
      skills
    });
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Get all jobs
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().populate('employer', 'name email');
    res.json(jobs);
  } catch {
    res.status(500).send('Server error');
  }
});

// Get single job by ID
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('employer', 'name email');
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    res.json(job);
  } catch {
    res.status(500).send('Server error');
  }
});

// Update job (only employer who posted)
router.put('/:id', auth, roleAuthorize(['employer']), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    if (job.employer.toString() !== req.user.userId) return res.status(403).json({ msg: 'Unauthorized' });

    Object.assign(job, req.body);
    await job.save();
    res.json(job);
  } catch {
    res.status(500).send('Server error');
  }
});

// Delete job (only employer who posted)
router.delete('/:id', auth, roleAuthorize(['employer']), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    if (job.employer.toString() !== req.user.userId) return res.status(403).json({ msg: 'Unauthorized' });

    await job.deleteOne();
    res.json({ msg: 'Job removed' });
  } catch {
    res.status(500).send('Server error');
  }
});

module.exports = router;
