import { Router } from 'express';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { protect, allow } from '../middleware/auth.js';
const router = Router();
router.post('/:jobId', protect, allow('student'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    const application = await Application.create({ job: job._id, student: req.user._id, resumeLink: req.body.resumeLink || '' });
    res.status(201).json({ application });
  } catch (e) { if (e.code === 11000) return res.status(409).json({ message: 'You already applied for this job' }); next(e); }
});
router.get('/mine', protect, async (req, res, next) => {
  try {
    const filter = req.user.role === 'student' ? { student: req.user._id } : {};
    const apps = await Application.find(filter).populate('job').populate('student', 'name email').sort({ createdAt: -1 });
    res.json({ applications: apps });
  } catch (e) { next(e); }
});
router.patch('/:id/status', protect, allow('recruiter', 'admin'), async (req, res, next) => {
  try {
    if (!['Applied', 'Shortlisted', 'Rejected'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
    const app = await Application.findById(req.params.id).populate('job');
    if (!app) return res.status(404).json({ message: 'Application not found' });
    if (req.user.role !== 'admin' && !app.job.recruiter.equals(req.user._id)) return res.status(403).json({ message: 'Not your applicant' });
    app.status = req.body.status; await app.save(); res.json({ application: app });
  } catch (e) { next(e); }
});
export default router;
