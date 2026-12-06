import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Bookmark,
  Briefcase,
  Calendar,
  Check,
  Flag,
  Languages,
  MapPin,
  Phone,
  QrCode,
  Send,
  Share2,
  ShieldCheck,
  Star,
  X
} from 'lucide-react';
import api, { resolveMediaUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import VerificationBadge from '../components/VerificationBadge';
import JobRequestModal from '../components/JobRequestModal';

export default function WorkerPublicProfilePage() {
  const { identifier } = useParams();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('request');
  const [lightboxProject, setLightboxProject] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [savedState, setSavedState] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/workers/${identifier}`);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Worker profile not found');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [identifier]);

  const handleSaveWorker = async () => {
    if (!user || user.role !== 'customer') {
      setToast('Please log in as a Customer to save workers to your list.');
      return;
    }
    try {
      const res = await api.post(`/customers/saved/${data.profile._id}`);
      setSavedState(res.data.saved);
      setToast(res.data.message);
    } catch (err) {
      setToast(err.response?.data?.message || 'Failed to save worker');
    }
  };

  const handleShareProfile = async () => {
    const url = `${window.location.origin}/workers/${data.profile.workerId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch (_) {
      setToast(url);
    }
  };

  const handleReportReview = async (reviewId) => {
    if (!user) {
      setToast('Please log in to flag a review.');
      return;
    }
    try {
      await api.patch(`/reviews/${reviewId}/report`, { reason: 'Flagged from public profile' });
      setToast('Review flagged for admin moderation.');
    } catch (_) {
      setToast('Could not report review.');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-64 animate-pulse rounded-3xl bg-slate-200 mb-6" />
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (error || !data?.profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-extrabold text-navy-900">Worker Profile Not Found</h2>
        <p className="text-slate-600">{error}</p>
        <Link to="/workers" className="btn-primary">
          Browse Skilled Workers
        </Link>
      </div>
    );
  }

  const { profile, portfolio = [], reviews = [] } = data;
  const publicUrl = `${window.location.origin}/workers/${profile.workerId}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {toast && (
        <div className="rounded-xl bg-navy-900 text-white px-4 py-3 text-sm flex items-center justify-between shadow-lg">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} className="text-slate-300 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TOP PROFILE HERO CARD */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-navy-900 via-navy-800 to-saffron-600" />
        <div className="px-6 pb-8 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5">
              <img
                src={resolveMediaUrl(profile.profilePhoto) || '/uploads/samples/worker-1.svg'}
                alt={profile.fullName}
                className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl object-cover border-4 border-white shadow-lg bg-slate-100"
              />
              <div className="space-y-1.5 pt-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-navy-800 px-2.5 py-1 text-xs font-extrabold tracking-wider text-white">
                    ID: {profile.workerId}
                  </span>
                  <VerificationBadge status={profile.verificationStatus} showNote />
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      profile.availabilityStatus === 'Available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    ● {profile.availabilityStatus}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">{profile.fullName}</h1>
                <p className="text-base font-bold text-saffron-600">{profile.profession}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setModalMode('contact');
                  setModalOpen(true);
                }}
                className="btn-navy py-2.5 px-4 text-xs sm:text-sm"
              >
                <Phone className="h-4 w-4" /> Contact Worker
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalMode('request');
                  setModalOpen(true);
                }}
                className="btn-primary py-2.5 px-4 text-xs sm:text-sm"
              >
                <Send className="h-4 w-4" /> Send Job Request
              </button>
              <button
                type="button"
                onClick={handleSaveWorker}
                className={`btn-outline py-2.5 px-3.5 text-xs ${
                  savedState ? 'border-saffron-500 text-saffron-600 bg-saffron-50' : ''
                }`}
              >
                <Bookmark className="h-4 w-4" /> {savedState ? 'Saved' : 'Save Worker'}
              </button>
              <button type="button" onClick={handleShareProfile} className="btn-outline py-2.5 px-3.5 text-xs">
                {copiedShare ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
                {copiedShare ? 'Link Copied' : 'Share Profile'}
              </button>
              <button type="button" onClick={() => setShowQrModal(true)} className="btn-outline py-2.5 px-3.5 text-xs">
                <QrCode className="h-4 w-4" /> QR
              </button>
            </div>
          </div>

          {/* Key Metadata Strip */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-4 rounded-2xl bg-slate-50 border border-slate-200/70 p-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Experience</span>
              <strong className="text-navy-900 inline-flex items-center gap-1 mt-0.5">
                <Briefcase className="h-4 w-4 text-saffron-500" /> {profile.experienceYears} Years
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Expected Daily Wage</span>
              <strong className="text-navy-900 mt-0.5 block">₹{profile.expectedDailyWage} / day</strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Location</span>
              <strong className="text-navy-900 inline-flex items-center gap-1 mt-0.5">
                <MapPin className="h-4 w-4 text-saffron-500" /> {profile.city} ({profile.pinCode})
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Languages</span>
              <strong className="text-navy-900 inline-flex items-center gap-1 mt-0.5">
                <Languages className="h-4 w-4 text-saffron-500" /> {(profile.languagesKnown || []).join(', ')}
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Customer Rating</span>
              <strong className="text-navy-900 inline-flex items-center gap-1 mt-0.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                {profile.averageRating ? `${profile.averageRating.toFixed(1)} (${profile.totalReviews})` : 'New Profile'}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* ABOUT + SKILLS + TRUST CLARITY */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 card-surface p-6 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-navy-900 mb-2">About {profile.fullName}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {profile.bio || `${profile.fullName} is a skilled ${profile.profession} based in ${profile.city}.`}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-navy-800 mb-2.5">
              Verified Skills &amp; Specialties
            </h3>
            <div className="flex flex-wrap gap-2">
              {(profile.skills || []).map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-xl bg-navy-50 px-3.5 py-1.5 text-xs font-bold text-navy-800 border border-navy-100"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="card-surface p-6 space-y-4 bg-slate-50/70">
          <div className="flex items-center gap-2 text-navy-900 font-extrabold">
            <ShieldCheck className="h-5 w-5 text-saffron-500" />
            Trust &amp; Identity Summary
          </div>
          <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <p>
              <strong>Verification Status:</strong> {profile.verificationStatus}
            </p>
            <p>
              <strong>Address Area:</strong> {profile.fullAddress}, {profile.city}, {profile.state}
            </p>
            <p>
              <strong>Completed Platform Jobs:</strong> {profile.completedJobsCount || 0}
            </p>
            <p className="rounded-xl bg-white p-3 border border-slate-200 text-[11px] text-slate-500">
              Disclaimer: KAAM-SETU Platform Verification confirms identity document review by platform admins and is distinct from government trade licenses.
            </p>
          </div>
        </div>
      </div>

      {/* WORK PORTFOLIO GALLERY */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-navy-900">
            Completed Work Portfolio ({portfolio.length})
          </h2>
        </div>

        {portfolio.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">
            No portfolio projects uploaded yet.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((proj) => (
              <div
                key={proj._id}
                onClick={() => setLightboxProject(proj)}
                className="card-surface overflow-hidden cursor-pointer group"
              >
                <div className="h-48 overflow-hidden bg-slate-900">
                  <img
                    src={resolveMediaUrl(proj.images?.[0]) || '/uploads/samples/port-electrical.svg'}
                    alt={proj.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="rounded-md bg-saffron-50 px-2 py-0.5 font-bold text-saffron-700">
                      {proj.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(proj.completionDate).toLocaleDateString('en-IN', {
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <h3 className="font-bold text-navy-900 group-hover:text-saffron-600 transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{proj.description}</p>
                  <p className="text-xs font-medium text-slate-500 inline-flex items-center gap-1 pt-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {proj.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CUSTOMER REVIEWS & RATINGS */}
      <div className="card-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Customer Reviews &amp; Ratings</h2>
            <p className="text-xs text-slate-500">
              Only customers associated with a Completed job request can submit a verified review.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-2 border border-amber-200">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
            <span className="text-lg font-extrabold text-navy-900">
              {profile.averageRating ? profile.averageRating.toFixed(1) : '—'}
            </span>
            <span className="text-xs text-slate-600">({reviews.length} verified reviews)</span>
          </div>
        </div>

        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No verified job reviews submitted yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div key={rev._id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-navy-900">
                      {rev.customer?.fullName || 'Verified Customer'}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      ✓ Verified Job
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                    <Star className="h-3.5 w-3.5 fill-amber-400" /> {rev.rating}.0
                  </div>
                </div>
                <p className="text-sm text-slate-700">{rev.comment}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>{new Date(rev.createdAt).toLocaleDateString('en-IN')}</span>
                  <button
                    type="button"
                    onClick={() => handleReportReview(rev._id)}
                    className="inline-flex items-center gap-1 hover:text-red-600"
                  >
                    <Flag className="h-3 w-3" /> Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Portfolio Lightbox Modal */}
      {lightboxProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm">
          <div className="relative max-w-2xl w-full rounded-3xl bg-white overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxProject(null)}
              className="absolute top-4 right-4 z-10 rounded-full bg-white/90 p-2 text-slate-700 hover:bg-white shadow"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={resolveMediaUrl(lightboxProject.images?.[0]) || '/uploads/samples/port-electrical.svg'}
              alt={lightboxProject.title}
              className="w-full max-h-96 object-cover bg-slate-900"
            />
            <div className="p-6 space-y-2">
              <span className="text-xs font-bold text-saffron-600 uppercase">{lightboxProject.category}</span>
              <h3 className="text-xl font-extrabold text-navy-900">{lightboxProject.title}</h3>
              <p className="text-sm text-slate-600">{lightboxProject.description}</p>
              <p className="text-xs text-slate-500 pt-1">
                Location: {lightboxProject.location} • Completed:{' '}
                {new Date(lightboxProject.completionDate).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4">
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-center space-y-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-extrabold text-navy-900">Scan QR Profile</h3>
            <div className="inline-block rounded-2xl border border-slate-200 p-4 bg-slate-50">
              <QRCodeCanvas value={publicUrl} size={180} />
            </div>
            <p className="text-xs font-bold text-saffron-600">{profile.workerId}</p>
            <p className="text-xs text-slate-500 break-all">{publicUrl}</p>
          </div>
        </div>
      )}

      {/* Contact / Job Request Modal */}
      <JobRequestModal
        worker={profile}
        isOpen={modalOpen}
        initialMode={modalMode}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
