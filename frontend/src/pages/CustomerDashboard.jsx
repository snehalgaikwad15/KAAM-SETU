import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Phone,
  Search,
  Settings,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  Plus
} from 'lucide-react';
import api, { resolveMediaUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import VerificationBadge from '../components/VerificationBadge';

export default function CustomerDashboard() {
  const { logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  // Profile form
  const [profileForm, setProfileForm] = useState({});

  // Verified Review Modal state
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  // Open Job post state
  const [openJobForm, setOpenJobForm] = useState({
    title: '',
    requiredProfession: 'Electrician',
    description: '',
    requiredSkills: '',
    workLocation: '',
    city: 'Pune',
    expectedBudget: '900',
    jobDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/customers/dashboard/me');
      setData(res.data);
      setProfileForm(res.data.profile || {});
      setOpenJobForm((prev) => ({
        ...prev,
        city: res.data.profile?.city || 'Pune',
        workLocation: res.data.profile?.address || ''
      }));
    } catch (err) {
      console.error('Customer dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const handleRemoveSaved = async (workerProfileId) => {
    try {
      await api.post(`/customers/saved/${workerProfileId}`);
      flashNotice('Removed from saved workers');
      await loadDashboard();
    } catch (_) {}
  };

  const handleMarkCompleted = async (requestId) => {
    try {
      await api.patch(`/jobs/requests/${requestId}/status`, { status: 'Completed' });
      flashNotice('Job marked Completed! You can now submit a verified review.');
      await loadDashboard();
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Could not update status');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        jobRequestId: reviewModal._id,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      flashNotice('Verified review published! Thank you for your feedback.');
      setReviewModal(null);
      setReviewForm({ rating: 5, comment: '' });
      await loadDashboard();
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Could not submit review');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/customers/profile/me', profileForm);
      flashNotice('Profile settings saved!');
      await loadDashboard();
    } catch (err) {
      flashNotice('Failed to update profile');
    }
  };

  const handlePostOpenJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs/open', openJobForm);
      flashNotice('Open job posted to Worker Marketplace!');
      setOpenJobForm({ ...openJobForm, title: '', description: '' });
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Failed to post open job');
    }
  };

  const sidebarItems = [
    { id: 'overview', label: t.dashboard.overview, icon: LayoutDashboard },
    { id: 'find', label: t.dashboard.findWorkers, icon: Search },
    { id: 'saved', label: t.dashboard.savedWorkers, icon: Bookmark },
    { id: 'requests', label: t.dashboard.myJobRequests, icon: Briefcase },
    { id: 'contacted', label: t.dashboard.contactedWorkers, icon: Phone },
    { id: 'settings', label: t.dashboard.profileSettings, icon: Settings }
  ];

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  const { profile, stats = {}, savedWorkers = [], jobRequests = [], contactedWorkers = [] } = data || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {notice && (
        <div className="mb-4 rounded-xl bg-emerald-600 text-white px-4 py-3 text-sm font-semibold shadow">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* SIDEBAR */}
        <aside className="card-surface p-4 h-fit lg:sticky lg:top-20 space-y-4">
          <div className="pb-4 border-b border-slate-100">
            <div className="text-xs font-bold uppercase tracking-wider text-saffron-600">
              {profile?.customerType || 'Customer'}
            </div>
            <div className="font-extrabold text-base text-navy-900 truncate">{profile?.fullName}</div>
            <div className="text-xs text-slate-500">{profile?.city}</div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'find') {
                      navigate('/workers');
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                    active ? 'bg-navy-800 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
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

        {/* MAIN CONTENT */}
        <main className="space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="card-surface p-6 bg-gradient-to-r from-navy-900 to-navy-800 text-white flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-saffron-400">
                    Customer Dashboard
                  </span>
                  <h1 className="text-2xl font-extrabold mt-0.5">Welcome, {profile?.fullName}</h1>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    Manage your job requests, saved skilled workers, and verified reviews.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link to="/ai-match" className="btn-primary py-2.5 px-4 text-xs">
                    <Sparkles className="h-4 w-4" /> AI Smart Match
                  </Link>
                  <Link to="/workers" className="btn-outline py-2.5 px-4 text-xs bg-white text-navy-900">
                    <Search className="h-4 w-4" /> Find Workers
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Requests', value: stats.totalRequests || 0 },
                  { label: 'Pending', value: stats.pendingRequests || 0 },
                  { label: 'Accepted', value: stats.acceptedRequests || 0 },
                  { label: 'Completed Jobs', value: stats.completedRequests || 0 },
                  { label: 'Saved Workers', value: stats.savedCount || 0 }
                ].map((s, i) => (
                  <div key={i} className="card-surface p-4 text-center">
                    <div className="text-2xl font-extrabold text-navy-900">{s.value}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Post Open Job to Worker Board */}
              <form onSubmit={handlePostOpenJob} className="card-surface p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
                  <Plus className="h-5 w-5 text-saffron-500" />
                  Post an Open Job Requirement (Workers Can Apply)
                </h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    required
                    placeholder="Job Title (e.g. Balcony Waterproofing)"
                    value={openJobForm.title}
                    onChange={(e) => setOpenJobForm({ ...openJobForm, title: e.target.value })}
                    className="input-field"
                  />
                  <select
                    value={openJobForm.requiredProfession}
                    onChange={(e) => setOpenJobForm({ ...openJobForm, requiredProfession: e.target.value })}
                    className="input-field"
                  >
                    <option value="Electrician">Electrician</option>
                    <option value="Plumber">Plumber</option>
                    <option value="Carpenter">Carpenter</option>
                    <option value="Painter">Painter</option>
                    <option value="Mason">Mason</option>
                    <option value="Welder">Welder</option>
                    <option value="Construction Worker">Construction Worker</option>
                    <option value="Furniture Craftsman">Furniture Craftsman</option>
                  </select>
                  <input
                    type="number"
                    required
                    placeholder="Daily Budget (₹)"
                    value={openJobForm.expectedBudget}
                    onChange={(e) => setOpenJobForm({ ...openJobForm, expectedBudget: e.target.value })}
                    className="input-field"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Describe work details, city, and timeline..."
                  value={openJobForm.description}
                  onChange={(e) => setOpenJobForm({ ...openJobForm, description: e.target.value })}
                  className="input-field"
                />
                <button type="submit" className="btn-navy text-xs">
                  Post Open Job
                </button>
              </form>
            </div>
          )}

          {/* SAVED WORKERS */}
          {activeTab === 'saved' && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900">Saved Workers ({savedWorkers.length})</h2>
              {savedWorkers.length === 0 ? (
                <div className="card-surface p-8 text-center text-sm text-slate-500">
                  No saved workers yet. Browse workers and click &ldquo;Save Worker&rdquo;.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {savedWorkers.map((sw) => {
                    const w = sw.workerProfile;
                    if (!w) return null;
                    return (
                      <div key={sw._id} className="card-surface p-5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={resolveMediaUrl(w.profilePhoto) || '/uploads/samples/worker-1.svg'}
                            alt={w.fullName}
                            className="h-14 w-14 rounded-2xl object-cover border border-slate-200"
                          />
                          <div>
                            <h3 className="font-bold text-navy-900">{w.fullName}</h3>
                            <p className="text-xs font-semibold text-saffron-600">
                              {w.profession} • {w.city}
                            </p>
                            <VerificationBadge status={w.verificationStatus} />
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Link to={`/workers/${w.workerId}`} className="btn-navy py-1.5 px-3 text-xs">
                            View Profile
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemoveSaved(w._id)}
                            className="text-xs font-bold text-red-600 hover:underline inline-flex items-center justify-center gap-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MY JOB REQUESTS */}
          {activeTab === 'requests' && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900">My Job Requests ({jobRequests.length})</h2>
              {jobRequests.length === 0 ? (
                <div className="card-surface p-8 text-center text-sm text-slate-500">
                  You haven&apos;t sent any job requests yet.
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
                          Worker: <Link to={`/workers/${reqItem.workerProfile?.workerId}`} className="font-bold text-navy-700 hover:underline">{reqItem.workerProfile?.fullName}</Link> ({reqItem.workerProfile?.profession})
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-extrabold text-saffron-600">₹{reqItem.expectedBudget}/day</div>
                        <div className="text-xs text-slate-500">
                          {new Date(reqItem.jobDate).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600">{reqItem.description}</p>
                    {reqItem.workerNote && (
                      <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700 border border-slate-200">
                        <strong>Worker Note:</strong> {reqItem.workerNote}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      {reqItem.status === 'Accepted' && (
                        <button
                          type="button"
                          onClick={() => handleMarkCompleted(reqItem._id)}
                          className="btn-navy py-2 px-4 text-xs"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Mark Job Completed
                        </button>
                      )}
                      {reqItem.status === 'Completed' && !reqItem.hasReview && (
                        <button
                          type="button"
                          onClick={() => setReviewModal(reqItem)}
                          className="btn-primary py-2 px-4 text-xs"
                        >
                          <Star className="h-4 w-4" /> Leave Verified Job Review
                        </button>
                      )}
                      {reqItem.hasReview && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" /> Verified Review Submitted
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* CONTACTED WORKERS */}
          {activeTab === 'contacted' && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900">Contacted Workers ({contactedWorkers.length})</h2>
              {contactedWorkers.length === 0 ? (
                <div className="card-surface p-8 text-center text-sm text-slate-500">
                  No contacted workers logged yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {contactedWorkers.map((c, idx) => {
                    const w = c.workerProfile;
                    if (!w) return null;
                    return (
                      <div key={idx} className="card-surface p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveMediaUrl(w.profilePhoto) || '/uploads/samples/worker-1.svg'}
                            alt={w.fullName}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                          <div>
                            <div className="font-bold text-sm text-navy-900">{w.fullName}</div>
                            <div className="text-xs text-slate-500">
                              {w.profession} • {c.channel}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {new Date(c.contactedAt).toLocaleDateString('en-IN')}
                            </div>
                          </div>
                        </div>
                        <Link to={`/workers/${w.workerId}`} className="btn-outline py-1.5 px-3 text-xs">
                          Profile
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PROFILE SETTINGS */}
          {activeTab === 'settings' && (
            <form onSubmit={handleUpdateProfile} className="card-surface p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900">Customer Profile Settings</h2>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Account Type</label>
                  <select
                    value={profileForm.customerType || 'Homeowner'}
                    onChange={(e) => setProfileForm({ ...profileForm, customerType: e.target.value })}
                    className="input-field"
                  >
                    <option value="Homeowner">Homeowner</option>
                    <option value="Contractor">Contractor</option>
                    <option value="Business">Business</option>
                    <option value="Individual">Individual</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
                  <input
                    value={profileForm.address || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Verified Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form onSubmit={handleSubmitReview} className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-extrabold text-navy-900">Rate &amp; Review Completed Job</h3>
            <p className="text-xs text-slate-500">
              Job: <strong>{reviewModal.jobTitle}</strong> by {reviewModal.workerProfile?.fullName}
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Star Rating (1–5)</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: num })}
                    className={`flex-1 rounded-xl py-2 text-sm font-bold border ${
                      reviewForm.rating >= num
                        ? 'bg-amber-400 text-white border-amber-500'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {num} ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Share Your Experience *</label>
              <textarea
                required
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Punctuality, work quality, pricing transparency..."
                className="input-field"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1">
                Submit Verified Review
              </button>
              <button type="button" onClick={() => setReviewModal(null)} className="btn-outline">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
