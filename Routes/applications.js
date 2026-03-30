const express = require('express');
const router = express.Router();
const { auth, roleAuthorize } = require('../middleware/auth');
const Application = require('../models/Application');
const Job = require('../models/job');

// Apply to job (jobseekers only)
router.post('/', auth, roleAuthorize(['jobseeker']), async (req, res) => {
  try {
    const { jobId, coverLetter, resumeUrl } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ msg: 'Job not found' });

    const application = new Application({
      job: jobId,
      jobSeeker: req.user.userId,
      coverLetter,
      resumeUrl
    });
    await application.save();
    res.status(201).json(application);
  } catch {
    res.status(500).send('Server error');
  }
});

// List all applications by logged-in user
router.get('/my-applications', auth, roleAuthorize(['jobseeker']), async (req, res) => {
  try {
    const applications = await Application.find({ jobSeeker: req.user.userId }).populate('job');
    res.json(applications);
  } catch {
    res.status(500).send('Server error');
  }
});

// Employer: List applications for their jobs
router.get('/job/:jobId', auth, roleAuthorize(['employer']), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    if (job.employer.toString() !== req.user.userId) return res.status(403).json({ msg: 'Unauthorized' });

    const applications = await Application.find({ job: req.params.jobId }).populate('jobSeeker', 'name email');
    res.json(applications);
  } catch {
    res.status(500).send('Server error');
  }
});

// Employer: Update application status
router.put('/:id/status', auth, roleAuthorize(['employer']), async (req, res) => {
  try {
    const { status } = req.body; // accepted, rejected, reviewed
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ msg: 'Application not found' });

    if (application.job.employer.toString() !== req.user.userId) return res.status(403).json({ msg: 'Unauthorized' });

    application.status = status;
    await application.save();
    res.json(application);
  } catch {
    res.status(500).send('Server error');
  }
});

module.exports = router;
