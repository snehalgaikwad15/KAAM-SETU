import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Flag,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
  XCircle,
  HardHat,
  EyeOff
} from 'lucide-react';
import api, { resolveMediaUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import VerificationBadge from '../components/VerificationBadge';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [jobRequests, setJobRequests] = useState([]);
  const [reportedReviews, setReportedReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [noteInput, setNoteInput] = useState({});

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [ovRes, wRes, cRes, vRes, jrRes, revRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/workers'),
        api.get('/admin/customers'),
        api.get('/admin/verifications'),
        api.get('/admin/job-requests'),
        api.get('/admin/reviews/reported')
      ]);
      setOverview(ovRes.data);
      setWorkers(wRes.data.workers || []);
      setCustomers(cRes.data.customers || []);
      setVerifications(vRes.data.verifications || []);
      setJobRequests(jrRes.data.requests || []);
      setReportedReviews(revRes.data.reviews || []);
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const handleVerificationDecision = async (id, decision) => {
    try {
      await api.patch(`/admin/verifications/${id}`, {
        decision,
        adminNotes: noteInput[id] || (decision === 'Verified' ? 'Verified by KAAM-SETU Admin' : 'Document unclear')
      });
      flashNotice(`Verification marked as ${decision}`);
      await loadAdminData();
    } catch (err) {
      flashNotice(err.response?.data?.message || 'Action failed');
    }
  };

  const handleToggleWorker = async (workerId, patch) => {
    try {
      await api.patch(`/admin/workers/${workerId}`, patch);
      flashNotice('Worker status updated');
      await loadAdminData();
    } catch (_) {
      flashNotice('Failed to update worker');
    }
  };

  const handleModerateReview = async (reviewId, action) => {
    try {
      await api.patch(`/admin/reviews/${reviewId}`, { action });
      flashNotice(`Review ${action === 'hide' ? 'hidden' : 'report dismissed'}`);
      await loadAdminData();
    } catch (_) {
      flashNotice('Moderation failed');
    }
  };

  const sidebarItems = [
    { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
    { id: 'verifications', label: 'Verification Requests', icon: ShieldCheck },
    { id: 'workers', label: 'Manage Workers', icon: HardHat },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'jobs', label: 'Job Requests', icon: Briefcase },
    { id: 'reviews', label: 'Reported Reviews', icon: Flag }
  ];

  if (loading && !overview) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  const stats = overview?.stats || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {notice && (
        <div className="mb-4 rounded-xl bg-emerald-600 text-white px-4 py-3 text-sm font-semibold shadow">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="card-surface p-4 h-fit lg:sticky lg:top-20 space-y-4">
          <div className="pb-4 border-b border-slate-100">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-saffron-600">
              Admin Control Center
            </span>
            <h2 className="text-lg font-extrabold text-navy-900">KAAM-SETU Admin</h2>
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
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                    active ? 'bg-navy-800 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? 'text-saffron-400' : 'text-slate-500'}`} />
                    {item.label}
                  </span>
                  {item.id === 'verifications' && stats.pendingVerifications > 0 && (
                    <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {stats.pendingVerifications}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-red-600 hover:bg-red-50 mt-2"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </nav>
        </aside>

        <main className="space-y-6">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Total Registered Workers', value: stats.totalWorkers || 0 },
                  { label: 'Active Available Workers', value: stats.activeWorkers || 0 },
                  { label: 'Total Customers', value: stats.totalCustomers || 0 },
                  { label: 'Total Job Requests', value: stats.totalJobRequests || 0 },
                  { label: 'Pending Verifications', value: stats.pendingVerifications || 0 },
                  { label: 'Completed Jobs', value: stats.completedJobs || 0 }
                ].map((m, i) => (
                  <div key={i} className="card-surface p-5">
                    <div className="text-3xl font-extrabold text-navy-900">{m.value}</div>
                    <div className="text-xs font-semibold text-slate-500 mt-1">{m.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="card-surface p-6 space-y-3">
                  <h3 className="font-extrabold text-navy-900">Workers by Profession</h3>
                  {(overview?.professionBreakdown || []).map((p) => (
                    <div key={p._id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{p._id}</span>
                        <span>{p.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-saffron-500 rounded-full"
                          style={{ width: `${Math.min(100, (p.count / (stats.totalWorkers || 1)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="card-surface p-6 space-y-3">
                  <h3 className="font-extrabold text-navy-900">Workers by City Hub</h3>
                  {(overview?.cityBreakdown || []).map((c) => (
                    <div key={c._id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{c._id}</span>
                        <span>{c.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-navy-800 rounded-full"
                          style={{ width: `${Math.min(100, (c.count / (stats.totalWorkers || 1)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VERIFICATION REQUESTS */}
          {activeTab === 'verifications' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-navy-900">Verification Review Queue</h2>
                <p className="text-xs text-slate-500">
                  Manually review worker identity submissions before granting the Platform Verified badge.
                </p>
              </div>
              {verifications.map((v) => (
                <div key={v._id} className="card-surface p-5 grid gap-5 md:grid-cols-[200px_1fr] items-center">
                  <img
                    src={resolveMediaUrl(v.documentImage) || '/uploads/samples/sample-id-doc.svg'}
                    alt="Verification Document"
                    className="h-32 w-full rounded-xl object-cover border border-slate-200 bg-slate-50"
                  />
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-navy-900">{v.workerProfile?.fullName}</span>{' '}
                        <span className="text-xs font-bold text-saffron-600">({v.workerProfile?.workerId})</span>
                        <div className="text-xs text-slate-500">
                          {v.workerProfile?.profession} • {v.workerProfile?.city}
                        </div>
                      </div>
                      <VerificationBadge status={v.status} />
                    </div>

                    <div className="text-xs text-slate-700">
                      <strong>Document:</strong> {v.documentType} • <strong>Masked No:</strong> {v.documentNumberMasked}
                    </div>

                    {v.status === 'Verification Pending' ? (
                      <div className="pt-2 space-y-2">
                        <input
                          type="text"
                          placeholder="Optional admin review note..."
                          value={noteInput[v._id] || ''}
                          onChange={(e) => setNoteInput({ ...noteInput, [v._id]: e.target.value })}
                          className="input-field py-2 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerificationDecision(v._id, 'Verified')}
                            className="btn-navy py-2 px-4 text-xs"
                          >
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Approve Verification
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerificationDecision(v._id, 'Rejected')}
                            className="rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 inline-flex items-center gap-1"
                          >
                            <XCircle className="h-4 w-4" /> Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        <strong>Admin Notes:</strong> {v.adminNotes || 'Reviewed'}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MANAGE WORKERS */}
          {activeTab === 'workers' && (
            <div className="card-surface overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Worker</th>
                    <th className="p-4">Trade / City</th>
                    <th className="p-4">Verification</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {workers.map((w) => (
                    <tr key={w._id} className="hover:bg-slate-50/60">
                      <td className="p-4">
                        <Link to={`/workers/${w.workerId}`} className="font-bold text-navy-900 hover:underline">
                          {w.fullName}
                        </Link>
                        <div className="text-xs text-saffron-600 font-semibold">{w.workerId}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium">{w.profession}</div>
                        <div className="text-xs text-slate-500">{w.city} • ₹{w.expectedDailyWage}/day</div>
                      </td>
                      <td className="p-4">
                        <VerificationBadge status={w.verificationStatus} />
                      </td>
                      <td className="p-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            w.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {w.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="p-4 space-x-2">
                        <button
                          type="button"
                          onClick={() => handleToggleWorker(w._id, { isFeatured: !w.isFeatured })}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100"
                        >
                          {w.isFeatured ? '★ Featured' : 'Feature'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleWorker(w._id, { isActive: !w.isActive })}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100"
                        >
                          {w.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="card-surface overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c) => (
                    <tr key={c._id}>
                      <td className="p-4 font-bold text-navy-900">{c.fullName}</td>
                      <td className="p-4">{c.customerType}</td>
                      <td className="p-4 text-xs text-slate-600">
                        {c.email}
                        <br />
                        +91 {c.mobile}
                      </td>
                      <td className="p-4 text-xs text-slate-600">
                        {c.city} — {c.address}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* JOB REQUESTS */}
          {activeTab === 'jobs' && (
            <div className="space-y-3">
              <h2 className="text-xl font-extrabold text-navy-900">All Platform Job Requests ({jobRequests.length})</h2>
              {jobRequests.map((jr) => (
                <div key={jr._id} className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-navy-900">{jr.jobTitle}</div>
                    <div className="text-xs text-slate-500">
                      Customer: <strong>{jr.customerProfile?.fullName}</strong> → Worker:{' '}
                      <strong>{jr.workerProfile?.fullName}</strong> ({jr.workerProfile?.profession})
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-bold text-navy-800">
                      {jr.status}
                    </span>
                    <div className="text-xs font-bold text-saffron-600 mt-1">₹{jr.expectedBudget}/day</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* REPORTED REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900">Reported &amp; Moderated Reviews</h2>
              {reportedReviews.length === 0 ? (
                <div className="card-surface p-8 text-center text-sm text-slate-500">
                  No reported reviews currently require moderation.
                </div>
              ) : (
                reportedReviews.map((rev) => (
                  <div key={rev._id} className="card-surface p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-bold text-navy-900">
                        Worker: {rev.workerProfile?.fullName} • Rating: {rev.rating}★
                      </div>
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                        {rev.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">&ldquo;{rev.comment}&rdquo;</p>
                    <p className="text-xs text-slate-500">Reason: {rev.reportReason}</p>
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => handleModerateReview(rev._id, 'hide')}
                        className="rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white inline-flex items-center gap-1"
                      >
                        <EyeOff className="h-3.5 w-3.5" /> Hide Review
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerateReview(rev._id, 'dismiss')}
                        className="btn-outline py-1.5 px-3.5 text-xs"
                      >
                        Dismiss Report
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
