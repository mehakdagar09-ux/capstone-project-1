import React, { useEffect, useMemo, useState } from 'react';

const API = 'https://capstone-project-1-s62p.onrender.com/api';
const readUser = () => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } };
async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const response = await fetch(API + path, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
export default function App() {
  const [user, setUser] = useState(readUser);
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [jobForm, setJobForm] = useState({ title: '', company: '', location: 'Remote', type: 'Internship', description: '', skills: '' });
  const [skills, setSkills] = useState('');
  const [showPost, setShowPost] = useState(false);
  const matching = (job) => {
    const mine = (user?.skills || []).map(s => s.toLowerCase());
    const required = (job.skills || []).map(s => s.toLowerCase());
    if (!required.length) return 0;
    return Math.round(required.filter(s => mine.includes(s)).length / required.length * 100);
  };
  async function load() {
    try {
      const j = await request('/jobs'); setJobs(j.jobs);
      if (user) { const a = await request('/applications/mine'); setApps(a.applications); }
    } catch (e) { setMessage(e.message); }
  }
  useEffect(() => { load(); }, [user]);
  async function auth(e) {
    e.preventDefault(); setMessage('');
    try {
      const data = await request(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) });
      localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user)); setUser(data.user);
      setMessage(`Welcome, ${data.user.name}!`);
    } catch (e) { setMessage(e.message); }
  }
  function logout() { localStorage.clear(); setUser(null); setApps([]); setMessage('You have logged out.'); }
  async function apply(jobId) {
    try { await request(`/applications/${jobId}`, { method: 'POST', body: JSON.stringify({}) }); setMessage('Application submitted successfully!'); load(); }
    catch (e) { setMessage(e.message); }
  }
  async function postJob(e) {
    e.preventDefault();
    try {
      await request('/jobs', { method: 'POST', body: JSON.stringify({ ...jobForm, skills: jobForm.skills.split(',').map(s => s.trim()).filter(Boolean) }) });
      setJobForm({ title: '', company: '', location: 'Remote', type: 'Internship', description: '', skills: '' }); setShowPost(false); setMessage('Job published!'); load();
    } catch (e) { setMessage(e.message); }
  }
  async function updateStatus(id, status) {
    try { await request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); setMessage('Application status updated.'); load(); }
    catch (e) { setMessage(e.message); }
  }
  async function saveSkills(e) {
    e.preventDefault();
    try { const data = await request('/auth/skills', { method: 'PUT', body: JSON.stringify({ skills: skills.split(',').map(s => s.trim()).filter(Boolean) }) }); const next = { ...user, skills: data.user.skills }; localStorage.setItem('user', JSON.stringify(next)); setUser(next); setMessage('Skills saved. Matching scores updated.'); }
    catch (e) { setMessage(e.message); }
  }
  const visibleJobs = useMemo(() => jobs.filter(j => `${j.title} ${j.company} ${(j.skills || []).join(' ')}`.toLowerCase().includes(search.toLowerCase())), [jobs, search]);
  const appliedIds = new Set(apps.map(a => a.job?._id));
  return <div className="app">
    <header className="nav"><a className="brand" href="#"><span className="brand-icon">S</span> SkillBridge</a><span className="nav-tag">CAREERS, CONNECTED</span><div className="nav-right">{user ? <><span className="welcome">Hi, {user.name}</span><button className="outline small" onClick={logout}>Logout</button></> : <span className="welcome">Find your next opportunity</span>}</div></header>
    <main>
      <section className="hero"><div><div className="eyebrow">YOUR CAREER STARTS HERE</div><h1>Find work that<br/><span>moves you forward.</span></h1><p>Discover internships and jobs that match your skills. Build your future, one opportunity at a time.</p><a className="primary linkbtn" href="#opportunities">Explore opportunities ↓</a></div><div className="hero-card"><div className="orbit">✦</div><div className="hero-stat"><strong>{jobs.length}+</strong><span>opportunities listed</span></div><div className="hero-stat"><strong>{apps.length}+</strong><span>your applications</span></div><div className="mini-pill">✦ Find your fit</div></div></section>
    {message && <div className="notice"><span>{message}</span><button onClick={() => setMessage('')}>×</button></div>}
    {!user ? <section className="auth-card"><div><div className="eyebrow">GET STARTED</div><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p className="muted">Join students and recruiters building better careers.</p></div><form onSubmit={auth} className="form-grid">{mode === 'register' && <label>Full name<input required value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Your name"/></label>}<label>Email address<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input required minLength="6" type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} placeholder="At least 6 characters"/></label>{mode === 'register' && <label>Account type<select value={form.role} onChange={e => setForm({...form, role:e.target.value})}><option value="student">Student</option><option value="recruiter">Recruiter</option></select></label>}<button className="primary full">{mode === 'login' ? 'Login' : 'Create account'}</button></form><button className="textbtn" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New here? Create an account' : 'Already registered? Login'}</button></section> : <section className="dashboard">
      <div className="dash-head"><div><div className="eyebrow">YOUR WORKSPACE</div><h2>{user.role === 'student' ? 'Student dashboard' : user.role === 'admin' ? 'Admin dashboard' : 'Recruiter dashboard'}</h2></div><span className="role-chip">{user.role}</span></div>
      <div className="stats"><div className="stat"><span>Available jobs</span><strong>{jobs.length}</strong></div><div className="stat"><span>{user.role === 'student' ? 'My applications' : 'Applications received'}</span><strong>{apps.length}</strong></div><div className="stat"><span>Account status</span><strong className="active">Active</strong></div></div>
      {user.role === 'student' && <form className="skill-form" onSubmit={saveSkills}><label>Your skills <span className="muted">(comma-separated)</span><input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Python, React, HTML, SQL"/></label><button className="darkbtn">Save skills</button></form>}
      {user.role !== 'student' && user.role !== 'admin' && <button className="primary" onClick={() => setShowPost(!showPost)}>{showPost ? 'Close form' : '+ Post a job'}</button>}
      {showPost && <form className="job-form" onSubmit={postJob}><h3>Publish an opportunity</h3><div className="form-grid two"><label>Job title<input required value={jobForm.title} onChange={e => setJobForm({...jobForm,title:e.target.value})}/></label><label>Company<input required value={jobForm.company} onChange={e => setJobForm({...jobForm,company:e.target.value})}/></label><label>Location<input value={jobForm.location} onChange={e => setJobForm({...jobForm,location:e.target.value})}/></label><label>Type<select value={jobForm.type} onChange={e => setJobForm({...jobForm,type:e.target.value})}><option>Internship</option><option>Full-time</option><option>Part-time</option></select></label><label className="wide">Required skills<input value={jobForm.skills} onChange={e => setJobForm({...jobForm,skills:e.target.value})} placeholder="React, JavaScript, CSS"/></label><label className="wide">Description<textarea required value={jobForm.description} onChange={e => setJobForm({...jobForm,description:e.target.value})}/></label></div><button className="primary">Publish job</button></form>}
    </section>}
    <section id="opportunities" className="opportunities"><div className="section-head"><div><div className="eyebrow">HANDPICKED FOR YOUR GROWTH</div><h2>Latest opportunities</h2></div><input className="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search role, company or skill..."/></div><div className="job-grid">{visibleJobs.map(job => <article className="job-card" key={job._id}><div className="job-top"><div className="company-mark">{job.company?.[0]?.toUpperCase()}</div><span className="job-type">{job.type}</span></div><h3>{job.title}</h3><p className="company">{job.company} · {job.location}</p><p className="description">{job.description}</p><div className="tags">{job.skills?.map(s => <span key={s}>{s}</span>)}</div>{user?.role === 'student' && <div className="match-row"><span>Skill match</span><strong>{matching(job)}%</strong></div>}{user?.role === 'student' ? <button className="primary full" disabled={appliedIds.has(job._id)} onClick={() => apply(job._id)}>{appliedIds.has(job._id) ? 'Already applied' : 'Apply now →'}</button> : !user ? <p className="muted small-note">Login as a student to apply</p> : null}</article>)}{visibleJobs.length === 0 && <div className="empty">No opportunities found. Try another search.</div>}</div></section>
    {user && <section className="applications"><div className="eyebrow">TRACK YOUR PROGRESS</div><h2>{user.role === 'student' ? 'My applications' : 'Candidate applications'}</h2>{apps.length === 0 ? <p className="muted">No applications yet.</p> : <div className="table-wrap"><table><thead><tr><th>Opportunity</th><th>Candidate</th><th>Status</th>{user.role !== 'student' && <th>Update</th>}</tr></thead><tbody>{apps.map(a => <tr key={a._id}><td>{a.job?.title || 'Job removed'}</td><td>{a.student?.name || 'You'}</td><td><span className="status">{a.status}</span></td>{user.role !== 'student' && <td><select value={a.status} onChange={e => updateStatus(a._id,e.target.value)}><option>Applied</option><option>Shortlisted</option><option>Rejected</option></select></td>}</tr>)}</tbody></table></div>}</section>}
    <footer><a className="brand" href="#"><span className="brand-icon">S</span> SkillBridge</a><span>Connecting talent with opportunity.</span><span>© 2026 SkillBridge</span></footer>
    </main></div>;
}
