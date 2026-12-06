import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  MapPin,
  Plus,
  QrCode,
  Send,
  Settings,
  ShieldCheck,
  Star,
  ToggleLeft,
  Trash2,
  Upload,
  User,
  Wrench,
  XCircle
} from 'lucide-react';
import api, { resolveMediaUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import DigitalIdCard from '../components/DigitalIdCard';
import VerificationBadge from '../components/VerificationBadge';

export default function WorkerDashboard() {
  const { logout, setProfile: setAuthProfile } = useAuth();
  const { t, lang, changeLanguage } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [jobRequests, setJobRequests] = useState([]);
  const [openJobs, setOpenJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [verificationData, setVerificationData] = useState({ currentStatus: 'Not Verified', requests: [] });
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  // Profile Edit State
  const [profileForm, setProfileForm] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [skillInput, setSkillInput] = useState('');

  // Portfolio Form State
  const [portForm, setPortForm] = useState({
    editingId: null,
    title: '',
    description: '',
    category: 'Electrician',
    completionDate: new Date().toISOString().split('T')[0],
    location: ''
  });
  const [portFiles, setPortFiles] = useState([]);

  // Verification Form State
  const [verForm, setVerForm] = useState({
    documentType: 'Aadhaar Card (Masked)',
    documentNumberMasked: '',
    selfDeclaration: true
  });
  const [verFile, setVerFile] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [dashRes, reqRes, openRes, appRes, verRes] = await Promise.all([
        api.get('/workers/dashboard/me'),
        api.get('/jobs/requests/my'),
        api.get('/jobs/open'),
        api.get('/jobs/applications/my'),
        api.get('/verifications/me')
      ]);

      setDashboard(dashRes.data);
      setAuthProfile(dashRes.data.profile);
      setProfileForm({
        ...dashRes.data.profile,
        skills: dashRes.data.profile.skills || [],
        languagesKnown: dashRes.data.profile.languagesKnown || []
      });
      setPortForm((prev) => ({
        ...prev,
        category: dashRes.data.profile.profession || 'Electrician',
        location: dashRes.data.profile.city || ''
      }));
      setJobRequests(reqRes.data.requests || []);
      setOpenJobs(openRes.data.jobs || []);
      setMyApplications(appRes.data.applications || []);
      setVerificationData(verRes.data);
    } catch (err) {
      console.error('Worker dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    try {
      const fd = new FormData();
      ['fullName', 'mobile', 'profession', 'experienceYears', 'state', 'city', 'pinCode', 'fullAddress', 'expectedDailyWage', 'availabilityStatus', 'bio'].forEach(
        (key) => {
          if (profileForm[key] !== undefined) fd.append(key, profileForm[key]);
        }
      );
      fd.append('skills', JSON.stringify(profileForm.skills || []));
      fd.append('languagesKnown', JSON.stringify(profileForm.languagesKnown || []));
      if (photoFile) fd.append('profilePhoto', photoFile);

      const { data } = await api.put('/workers/profile/me', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      flashNotice(data.message || 'Profile updated!');
      setPhotoFile(null);
      await loadAll();
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleAvailabilityChange = async (nextStatus) => {
    try {
      await api.put('/workers/profile/me', { availabilityStatus: nextStatus });
      flashNotice(`Availability set to ${nextStatus}`);
      await loadAll();
    } catch (err) {
      flashNotice('Failed to update availability');
    }
  };

  const handlePortfolioSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', portForm.title);
      fd.append('description', portForm.description);
      fd.append('category', portForm.category);
      fd.append('completionDate', portForm.completionDate);
      fd.append('location', portForm.location);
      Array.from(portFiles).forEach((f) => fd.append('images', f));
      if (!portForm.editingId && portFiles.length === 0) {
        fd.append('sampleImage', '/uploads/samples/port-electrical.svg');
      }

      if (portForm.editingId) {
        await api.put(`/portfolio/${portForm.editingId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        flashNotice('Portfolio project updated!');
      } else {
        await api.post('/portfolio', fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        flashNotice('New portfolio project added!');
      }

      setPortForm({
        editingId: null,
        title: '',
        description: '',
        category: profileForm.profession || 'Electrician',
        completionDate: new Date().toISOString().split('T')[0],
        location: profileForm.city || ''
      });
      setPortFiles([]);
      await loadAll();
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Failed to save portfolio project');
    }
  };

  const handleDeletePortfolio = async (id) => {
    if (!window.confirm('Delete this portfolio project?')) return;
    try {
      await api.delete(`/portfolio/${id}`);
      flashNotice('Project deleted.');
      await loadAll();
    } catch (_) {
      flashNotice('Could not delete project');
    }
  };

  const handleRequestAction = async (reqId, status) => {
    try {
      await api.patch(`/jobs/requests/${reqId}/status`, { status });
      flashNotice(`Job request marked as ${status}`);
      await loadAll();
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Failed to update job request');
    }
  };

  const handleApplyOpenJob = async (jobId) => {
    try {
      await api.post(`/jobs/open/${jobId}/apply`, {
        coverNote: `Available for this job. Experienced ${profileForm.profession}.`,
        proposedDailyWage: profileForm.expectedDailyWage
      });
      flashNotice('Applied to open job successfully!');
      await loadAll();
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Could not apply');
    }
  };

  const handleVerificationSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('documentType', verForm.documentType);
      fd.append('documentNumberMasked', verForm.documentNumberMasked);
      fd.append('selfDeclaration', String(verForm.selfDeclaration));
      if (verFile) fd.append('documentImage', verFile);

      const { data } = await api.post('/verifications', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      flashNotice(data.message);
      setVerForm({ ...verForm, documentNumberMasked: '' });
      setVerFile(null);
      await loadAll();
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Failed to submit verification');
    }
  };

  const sidebarItems = [
    { id: 'overview', label: t.dashboard.overview, icon: LayoutDashboard },
    { id: 'profile', label: t.dashboard.myProfile, icon: User },
    { id: 'skills', label: t.dashboard.mySkills, icon: Wrench },
    { id: 'portfolio', label: t.dashboard.myPortfolio, icon: FolderGit2 },
    { id: 'requests', label: t.dashboard.jobRequests, icon: Briefcase },
    { id: 'applications', label: t.dashboard.myApplications, icon: ClipboardList },
    { id: 'reviews', label: t.dashboard.reviews, icon: Star },
    { id: 'availability', label: t.dashboard.availability, icon: ToggleLeft },
    { id: 'qrcard', label: t.dashboard.qrCard, icon: QrCode },
    { id: 'settings', label: t.dashboard.settings, icon: Settings }
  ];

  if (loading && !dashboard) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  const profile = dashboard?.profile;
  const stats = dashboard?.stats || {};
  const portfolioItems = dashboard?.portfolioItems || [];
  const reviews = dashboard?.reviews || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {notice && (
        <div className="mb-4 rounded-xl bg-emerald-600 text-white px-4 py-3 text-sm font-semibold shadow">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* SIDEBAR NAVIGATION */}
        <aside className="card-surface p-4 h-fit lg:sticky lg:top-20 space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <img
              src={resolveMediaUrl(profile?.profilePhoto) || '/uploads/samples/worker-1.svg'}
              alt={profile?.fullName}
              className="h-12 w-12 rounded-xl object-cover border border-slate-200"
            />
            <div className="min-w-0">
              <div className="font-bold text-sm text-navy-900 truncate">{profile?.fullName}</div>
              <div className="text-xs font-bold text-saffron-600">{profile?.workerId}</div>
            </div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                    active
                      ? 'bg-navy-800 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-saffron-400' : 'text-slate-500'}`} />
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-red-600 hover:bg-red-50 transition mt-2"
            >
              <LogOut className="h-4 w-4" />
              {t.dashboard.logout}
            </button>
          </nav>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="space-y-6">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="card-surface p-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-navy-900 to-navy-800 text-white">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-saffron-400">
                      Worker Dashboard
                    </span>
                    <VerificationBadge status={profile?.verificationStatus} />
                  </div>
                  <h1 className="text-2xl font-extrabold">Namaste, {profile?.fullName}</h1>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {profile?.profession} • {profile?.city} • Worker ID: <strong>{profile?.workerId}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('qrcard')}
                  className="btn-primary py-2.5 px-4 text-xs"
                >
                  <QrCode className="h-4 w-4" /> View QR ID Card
                </button>
              </div>

              {/* Required 6 Overview Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Profile Completion', value: `${stats.profileCompletion || 0}%`, icon: Award, accent: 'text-saffron-600' },
                  { label: 'Total Profile Views', value: stats.profileViews || 0, icon: Eye, accent: 'text-sky-600' },
                  { label: 'Portfolio Projects', value: stats.portfolioProjects || 0, icon: FolderGit2, accent: 'text-indigo-600' },
                  { label: 'Received Job Requests', value: stats.receivedRequests || 0, icon: Briefcase, accent: 'text-navy-800' },
                  { label: 'Accepted Jobs', value: stats.acceptedJobs || 0, icon: CheckCircle2, accent: 'text-emerald-600' },
                  { label: 'Average Rating', value: stats.averageRating ? `${stats.averageRating.toFixed(1)} ★` : 'New', icon: Star, accent: 'text-amber-500' }
                ].map((m, i) => {
                  const Icon = m.icon;
                  return (
                    <div key={i} className="card-surface p-5">
                      <Icon className={`h-6 w-6 ${m.accent} mb-2`} />
                      <div className="text-2xl font-extrabold text-navy-900">{m.value}</div>
                      <div className="text-xs font-medium text-slate-500 mt-0.5">{m.label}</div>
                    </div>
                  );
                })}
              </div>

              {/* Completion Progress Bar */}
              <div className="card-surface p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-navy-900">Digital Identity Completeness</span>
                  <span className="text-saffron-600">{stats.profileCompletion}%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-navy-800 to-saffron-500 transition-all"
                    style={{ width: `${stats.profileCompletion}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Tip: Upload work portfolio photographs and submit an identity document in Settings to stand out to customers.
                </p>
              </div>
            </div>
          )}

          {/* 2. MY PROFILE */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="card-surface p-6 space-y-5">
              <h2 className="text-xl font-extrabold text-navy-900">Edit My Profile</h2>

              <div className="flex items-center gap-4">
                <img
                  src={photoFile ? URL.createObjectURL(photoFile) : resolveMediaUrl(profile?.profilePhoto) || '/uploads/samples/worker-1.svg'}
                  alt="Avatar"
                  className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
                />
                <label className="btn-outline py-2 px-3.5 text-xs cursor-pointer">
                  <Upload className="h-4 w-4" /> Change Photo
                  <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="hidden" />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    value={profileForm.fullName || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile</label>
                  <input
                    value={profileForm.mobile || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                  <input
                    value={profileForm.city || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">PIN Code</label>
                  <input
                    value={profileForm.pinCode || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, pinCode: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Address</label>
                  <input
                    value={profileForm.fullAddress || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, fullAddress: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">About Me / Bio</label>
                  <textarea
                    rows={3}
                    value={profileForm.bio || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary">
                Save Profile Changes
              </button>
            </form>
          )}

          {/* 3. MY SKILLS */}
          {activeTab === 'skills' && (
            <form onSubmit={handleSaveProfile} className="card-surface p-6 space-y-5">
              <h2 className="text-xl font-extrabold text-navy-900">My Skills, Trade &amp; Wage</h2>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Profession</label>
                  <input
                    value={profileForm.profession || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, profession: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Years of Experience</label>
                  <input
                    type="number"
                    value={profileForm.experienceYears || 0}
                    onChange={(e) => setProfileForm({ ...profileForm, experienceYears: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Expected Daily Wage (₹)</label>
                  <input
                    type="number"
                    value={profileForm.expectedDailyWage || 0}
                    onChange={(e) => setProfileForm({ ...profileForm, expectedDailyWage: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Skills</label>
                <div className="flex gap-2 mb-3">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Add a new skill"
                    className="input-field flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = skillInput.trim();
                      if (val && !(profileForm.skills || []).includes(val)) {
                        setProfileForm({ ...profileForm, skills: [...(profileForm.skills || []), val] });
                        setSkillInput('');
                      }
                    }}
                    className="btn-navy px-4 text-xs"
                  >
                    <Plus className="h-4 w-4" /> Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(profileForm.skills || []).map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-navy-50 px-3 py-1.5 text-xs font-bold text-navy-800 border border-navy-100"
                    >
                      {sk}
                      <button
                        type="button"
                        onClick={() =>
                          setProfileForm({
                            ...profileForm,
                            skills: profileForm.skills.filter((s) => s !== sk)
                          })
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn-primary">
                Save Skills &amp; Rates
              </button>
            </form>
          )}

          {/* 4. MY PORTFOLIO */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6">
              <form onSubmit={handlePortfolioSubmit} className="card-surface p-6 space-y-4">
                <h2 className="text-xl font-extrabold text-navy-900">
                  {portForm.editingId ? 'Edit Portfolio Project' : 'Add Completed Work Project'}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Project Title *</label>
                    <input
                      required
                      value={portForm.title}
                      onChange={(e) => setPortForm({ ...portForm, title: e.target.value })}
                      placeholder="e.g., 3-BHK Smart MCB Panel Wiring"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Work Category *</label>
                    <input
                      required
                      value={portForm.category}
                      onChange={(e) => setPortForm({ ...portForm, category: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Completion Date *</label>
                    <input
                      type="date"
                      required
                      value={portForm.completionDate}
                      onChange={(e) => setPortForm({ ...portForm, completionDate: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Project Location *</label>
                    <input
                      required
                      value={portForm.location}
                      onChange={(e) => setPortForm({ ...portForm, location: e.target.value })}
                      placeholder="Area, City"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Project Description *</label>
                  <textarea
                    required
                    rows={2}
                    value={portForm.description}
                    onChange={(e) => setPortForm({ ...portForm, description: e.target.value })}
                    placeholder="Describe what you built, materials used, and results..."
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Upload Project Photographs</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setPortFiles(e.target.files)}
                    className="block w-full text-xs text-slate-600 file:mr-4 file:rounded-xl file:border-0 file:bg-navy-50 file:px-4 file:py-2 file:font-bold file:text-navy-800 hover:file:bg-navy-100"
                  />
                </div>

                <div className="flex gap-2">
                  <button type="submit" className="btn-primary">
                    <Plus className="h-4 w-4" />
                    {portForm.editingId ? 'Update Project' : 'Publish to Portfolio'}
                  </button>
                  {portForm.editingId && (
                    <button
                      type="button"
                      onClick={() =>
                        setPortForm({
                          editingId: null,
                          title: '',
                          description: '',
                          category: profile?.profession || 'Electrician',
                          completionDate: new Date().toISOString().split('T')[0],
                          location: profile?.city || ''
                        })
                      }
                      className="btn-outline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>

              <div className="grid gap-5 sm:grid-cols-2">
                {portfolioItems.map((item) => (
                  <div key={item._id} className="card-surface overflow-hidden">
                    <img
                      src={resolveMediaUrl(item.images?.[0]) || '/uploads/samples/port-electrical.svg'}
                      alt={item.title}
                      className="h-44 w-full object-cover bg-slate-900"
                    />
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-bold text-saffron-600">{item.category}</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(item.completionDate).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <h3 className="font-bold text-navy-900">{item.title}</h3>
                      <p className="text-xs text-slate-600">{item.description}</p>
                      <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {item.location}
                      </p>
                      <div className="flex gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() =>
                            setPortForm({
                              editingId: item._id,
                              title: item.title,
                              description: item.description,
                              category: item.category,
                              completionDate: new Date(item.completionDate).toISOString().split('T')[0],
                              location: item.location
                            })
                          }
                          className="btn-outline py-1.5 px-3 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePortfolio(item._id)}
                          className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 inline-flex items-center gap-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. JOB REQUESTS */}
          {activeTab === 'requests' && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900">Incoming Job Requests ({jobRequests.length})</h2>
              {jobRequests.length === 0 ? (
                <div className="card-surface p-8 text-center text-sm text-slate-500">
                  No direct job requests received yet.
                </div>
              ) : (
                jobRequests.map((reqItem) => (
                  <div key={reqItem._id} className="card-surface p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span
                          className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold mb-1.5 ${
                            reqItem.status === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : reqItem.status === 'Accepted'
                              ? 'bg-sky-100 text-sky-800'
                              : reqItem.status === 'Completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {reqItem.status}
                        </span>
                        <h3 className="text-lg font-extrabold text-navy-900">{reqItem.jobTitle}</h3>
                        <p className="text-xs text-slate-500">
                          From: <strong>{reqItem.customerProfile?.fullName}</strong> ({reqItem.customerProfile?.customerType}) • Contact: {reqItem.contactInfo}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-extrabold text-saffron-600">₹{reqItem.expectedBudget}/day</div>
                        <div className="text-xs text-slate-500">
                          Date: {new Date(reqItem.jobDate).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700">{reqItem.description}</p>
                    <p className="text-xs text-slate-500">
                      <MapPin className="inline h-3.5 w-3.5 mr-1" />
                      {reqItem.workLocation}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      {reqItem.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRequestAction(reqItem._id, 'Accepted')}
                            className="btn-navy py-2 px-4 text-xs"
                          >
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Accept Job
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRequestAction(reqItem._id, 'Rejected')}
                            className="rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 inline-flex items-center gap-1"
                          >
                            <XCircle className="h-4 w-4" /> Reject Job
                          </button>
                        </>
                      )}
                      {reqItem.status === 'Accepted' && (
                        <button
                          type="button"
                          onClick={() => handleRequestAction(reqItem._id, 'Completed')}
                          className="btn-primary py-2 px-4 text-xs"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Mark Job Completed
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 6. MY APPLICATIONS & OPEN JOBS */}
          {activeTab === 'applications' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-xl font-extrabold text-navy-900">Open Jobs Marketplace</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {openJobs.map((job) => {
                    const alreadyApplied = myApplications.some((a) => a.job?._id === job._id);
                    return (
                      <div key={job._id} className="card-surface p-5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="rounded-lg bg-saffron-50 px-2.5 py-1 text-xs font-bold text-saffron-700">
                            {job.requiredProfession}
                          </span>
                          <span className="font-extrabold text-navy-900 text-sm">₹{job.expectedBudget}/day</span>
                        </div>
                        <h3 className="font-bold text-navy-900">{job.title}</h3>
                        <p className="text-xs text-slate-600">{job.description}</p>
                        <p className="text-xs text-slate-500">
                          {job.workLocation} • {job.city}
                        </p>
                        <button
                          type="button"
                          disabled={alreadyApplied}
                          onClick={() => handleApplyOpenJob(job._id)}
                          className="btn-navy w-full py-2 text-xs mt-2"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {alreadyApplied ? 'Already Applied' : 'Apply for This Job'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-extrabold text-navy-900">My Submitted Applications ({myApplications.length})</h3>
                {myApplications.map((app) => (
                  <div key={app._id} className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-navy-900">{app.job?.title || 'Job Listing'}</div>
                      <div className="text-xs text-slate-500">
                        {app.job?.city} • Proposed Wage: ₹{app.proposedDailyWage}/day
                      </div>
                    </div>
                    <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-bold text-navy-800">
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. REVIEWS AND RATINGS */}
          {activeTab === 'reviews' && (
            <div className="card-surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-navy-900">Reviews and Ratings</h2>
                <span className="rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-extrabold text-amber-700 border border-amber-200">
                  Average: {stats.averageRating ? `${stats.averageRating.toFixed(1)} ★` : 'No Ratings Yet'}
                </span>
              </div>
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">Complete jobs to receive verified customer reviews.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="rounded-2xl border border-slate-200 p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-navy-900">{rev.customer?.fullName}</span>
                      <span className="text-xs font-bold text-amber-600">{rev.rating}.0 ★</span>
                    </div>
                    <p className="text-sm text-slate-700">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 8. AVAILABILITY */}
          {activeTab === 'availability' && (
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900">Manage Work Availability</h2>
              <p className="text-sm text-slate-600">
                Keep your availability updated so local customers and AI matching prioritize you when you are ready for work.
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                {['Available', 'Busy', 'On Leave'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleAvailabilityChange(status)}
                    className={`rounded-2xl border-2 p-5 text-left transition ${
                      profile?.availabilityStatus === status
                        ? 'border-saffron-500 bg-saffron-50'
                        : 'border-slate-200 hover:border-navy-300'
                    }`}
                  >
                    <div className="text-base font-extrabold text-navy-900">{status}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {status === 'Available'
                        ? 'Visible as ready for immediate hiring'
                        : status === 'Busy'
                        ? 'Currently working on an active site'
                        : 'Temporarily paused from new requests'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 9. QR IDENTITY CARD */}
          {activeTab === 'qrcard' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-navy-900">My Digital Worker QR Identity Card</h2>
                <p className="text-sm text-slate-600">
                  Share or print this card. Scanning the QR code opens your live public portfolio profile.
                </p>
              </div>
              <DigitalIdCard worker={profile} />
            </div>
          )}

          {/* 10. SETTINGS & VERIFICATION */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="card-surface p-6 space-y-4">
                <h2 className="text-xl font-extrabold text-navy-900">Language &amp; Account Preferences</h2>
                <div className="flex flex-wrap gap-3">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'hi', label: 'हिन्दी (Hindi)' },
                    { code: 'mr', label: 'मराठी (Marathi)' }
                  ].map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => changeLanguage(item.code)}
                      className={`rounded-xl px-4 py-2 text-xs font-bold border ${
                        lang === item.code ? 'bg-navy-800 text-white border-navy-800' : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Platform Verification Document Submission */}
              <form onSubmit={handleVerificationSubmit} className="card-surface p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-saffron-500" />
                      Platform Identity Verification
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Documents are manually reviewed by KAAM-SETU admins (never auto-verified). Separate from government trade licensing.
                    </p>
                  </div>
                  <VerificationBadge status={verificationData.currentStatus} showNote />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Document Type *</label>
                    <select
                      value={verForm.documentType}
                      onChange={(e) => setVerForm({ ...verForm, documentType: e.target.value })}
                      className="input-field"
                    >
                      <option value="Aadhaar Card (Masked)">Aadhaar Card (Masked)</option>
                      <option value="PAN Card">PAN Card</option>
                      <option value="Skill India / ITI Certificate">Skill India / ITI Certificate</option>
                      <option value="Local Trade License / Shramik Card">Local Trade License / Shramik Card</option>
                      <option value="Voter ID">Voter ID</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Masked Document Number *</label>
                    <input
                      required
                      value={verForm.documentNumberMasked}
                      onChange={(e) => setVerForm({ ...verForm, documentNumberMasked: e.target.value })}
                      placeholder="e.g., XXXX-XXXX-4829"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Upload Document Copy (JPG/PNG/PDF)</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setVerFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-slate-600 file:mr-4 file:rounded-xl file:border-0 file:bg-navy-50 file:px-4 file:py-2 file:font-bold file:text-navy-800"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={verForm.selfDeclaration}
                    onChange={(e) => setVerForm({ ...verForm, selfDeclaration: e.target.checked })}
                    required
                  />
                  I confirm this identity document belongs to me for KAAM-SETU platform identity review.
                </label>

                <button type="submit" className="btn-primary">
                  Submit for Admin Verification
                </button>

                {verificationData.requests?.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-bold text-navy-900">Submission History</div>
                    {verificationData.requests.map((vr) => (
                      <div key={vr._id} className="rounded-xl bg-slate-50 p-3 text-xs flex justify-between items-center">
                        <div>
                          <strong>{vr.documentType}</strong> ({vr.documentNumberMasked})
                          {vr.adminNotes && <p className="text-slate-500 mt-0.5">Admin Note: {vr.adminNotes}</p>}
                        </div>
                        <VerificationBadge status={vr.status} />
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
