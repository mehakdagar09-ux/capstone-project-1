import { Router } from 'express';
import Job from '../models/Job.js';
import { protect, allow } from '../middleware/auth.js';
const router = Router();
router.get('/', async (req, res, next) => {
  try {
    const filter = req.query.search ? { $or: [
      { title: { $regex: req.query.search, $options: 'i' } },
      { company: { $regex: req.query.search, $options: 'i' } },
      { skills: { $regex: req.query.search, $options: 'i' } }
    ] } : {};
    res.json({ jobs: await Job.find(filter).populate('recruiter', 'name').sort({ createdAt: -1 }) });
  } catch (e) { next(e); }
});
router.post('/', protect, allow('recruiter', 'admin'), async (req, res, next) => {
  try {
    const { title, company, description } = req.body;
    if (!title || !company || !description) return res.status(400).json({ message: 'Title, company and description are required' });
    const job = await Job.create({ ...req.body, recruiter: req.user._id });
    res.status(201).json({ job });
  } catch (e) { next(e); }
});
router.put('/:id', protect, allow('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && !job.recruiter.equals(req.user._id)) return res.status(403).json({ message: 'Not your job listing' });
    Object.assign(job, req.body); await job.save(); res.json({ job });
  } catch (e) { next(e); }
});
router.delete('/:id', protect, allow('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && !job.recruiter.equals(req.user._id)) return res.status(403).json({ message: 'Not your job listing' });
    await job.deleteOne(); res.json({ message: 'Job deleted' });
  } catch (e) { next(e); }
});
export default router;
