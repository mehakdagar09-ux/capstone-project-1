import mongoose from 'mongoose';
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  location: { type: String, default: 'Remote' },
  type: { type: String, enum: ['Internship', 'Full-time', 'Part-time'], default: 'Internship' },
  description: { type: String, required: true },
  skills: [{ type: String, trim: true }],
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
export default mongoose.model('Job', jobSchema);
