import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Send, X, CheckCircle2, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function JobRequestModal({ worker, isOpen, onClose, initialMode = 'request', matchScore }) {
  const { user, profile } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'request' or 'contact'
  const [form, setForm] = useState({
    jobTitle: '',
    requiredProfession: worker?.profession || '',
    description: '',
    requiredSkills: (worker?.skills || []).slice(0, 3).join(', '),
    workLocation: profile?.address || '',
    city: worker?.city || profile?.city || '',
    pinCode: worker?.pinCode || '',
    expectedBudget: worker?.expectedDailyWage || 800,
    jobDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    contactInfo: user?.mobile || ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [contactDetails, setContactDetails] = useState(null);

  if (!isOpen || !worker) return null;

  const handleDirectContact = async () => {
    setError('');
    setSubmitting(true);
    try {
      if (user?.role === 'customer') {
        const { data } = await api.post(`/customers/contact/${worker._id}`, {
          channel: 'Direct Inquiry',
          note: `Viewed contact for ${worker.profession}`
        });
        setContactDetails(data.workerContact);
      } else {
        setContactDetails({
          fullName: worker.fullName,
          mobile: worker.mobile,
          email: worker.email,
          workerId: worker.workerId
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch contact');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitJobRequest = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/jobs/requests', {
        workerProfileId: worker._id,
        ...form,
        matchScore
      });
      setSuccessMsg(`Job request sent to ${worker.fullName}! Track status from your Customer Dashboard.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send job request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
            KAAM-SETU Direct Connect
          </span>
          <h3 className="text-xl font-extrabold text-navy-900 mt-0.5">
            Connect with {worker.fullName}
          </h3>
          <p className="text-sm text-slate-500">
            {worker.profession} • {worker.city} • ₹{worker.expectedDailyWage}/day
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('request');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'request' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Send Job Request
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('contact');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'contact' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Direct Call / Contact Info
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {mode === 'contact' ? (
          <div className="space-y-4">
            {!contactDetails ? (
              <div className="rounded-2xl bg-navy-50 p-5 text-center space-y-3 border border-navy-100">
                <Phone className="h-10 w-10 text-saffron-500 mx-auto" />
                <p className="text-sm text-navy-900 font-medium">
                  Connect directly with <strong>{worker.fullName}</strong> — zero commission or middleman fees.
                </p>
                <button
                  type="button"
                  onClick={handleDirectContact}
                  disabled={submitting}
                  className="btn-primary w-full"
                >
                  <Phone className="h-4 w-4" />
                  {submitting ? 'Loading Contact...' : 'Reveal Mobile Number & Log Contact'}
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 font-bold">
                  <CheckCircle2 className="h-5 w-5" />
                  Direct Contact Details
                </div>
                <div className="space-y-1.5 text-sm text-slate-800">
                  <p><strong>Worker ID:</strong> {contactDetails.workerId}</p>
                  <p><strong>Mobile:</strong> <a href={`tel:${contactDetails.mobile}`} className="text-navy-800 underline font-bold">+91 {contactDetails.mobile}</a></p>
                  <p><strong>Email:</strong> {contactDetails.email}</p>
                </div>
                <div className="flex gap-2 pt-2">
                  <a href={`tel:${contactDetails.mobile}`} className="btn-navy flex-1 py-2.5 text-xs">
                    <Phone className="h-4 w-4" /> Call Now
                  </a>
                  <a
                    href={`https://wa.me/91${contactDetails.mobile.replace(/\D/g, '').slice(-10)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary flex-1 py-2.5 text-xs"
                  >
                    <MessageSquare className="h-4 w-4" /> WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        ) : successMsg ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
            <p className="text-base font-bold text-emerald-900">{successMsg}</p>
            <div className="flex gap-3 justify-center">
              <Link to="/dashboard/customer" className="btn-navy text-xs">
                Go to My Job Requests
              </Link>
              <button type="button" onClick={onClose} className="btn-outline text-xs">
                Close
              </button>
            </div>
          </div>
        ) : user?.role !== 'customer' ? (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-center space-y-3">
            <p className="text-sm font-semibold text-amber-900">
              Please sign in with a Customer account to send formal trackable job requests.
            </p>
            <div className="flex gap-2 justify-center">
              <Link to="/login?role=customer" className="btn-navy text-xs">
                Customer Login
              </Link>
              <Link to="/register/customer" className="btn-primary text-xs">
                Register as Customer
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitJobRequest} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Job Title *</label>
              <input
                required
                value={form.jobTitle}
                onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                placeholder="e.g., 2-BHK Complete Switchboard & Inverter Wiring"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Required Profession *</label>
                <input
                  required
                  value={form.requiredProfession}
                  onChange={(e) => setForm({ ...form, requiredProfession: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Expected Budget (₹/day) *</label>
                <input
                  type="number"
                  required
                  min="100"
                  value={form.expectedBudget}
                  onChange={(e) => setForm({ ...form, expectedBudget: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Work Description *</label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the work scope, materials, and timing..."
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Required Skills</label>
                <input
                  value={form.requiredSkills}
                  onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
                  placeholder="Wiring, MCB, Earthing"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Job Date *</label>
                <input
                  type="date"
                  required
                  value={form.jobDate}
                  onChange={(e) => setForm({ ...form, jobDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Work Location *</label>
                <input
                  required
                  value={form.workLocation}
                  onChange={(e) => setForm({ ...form, workLocation: e.target.value })}
                  placeholder="Flat / Area / Landmark"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact Mobile *</label>
                <input
                  required
                  value={form.contactInfo}
                  onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full mt-2">
              <Send className="h-4 w-4" />
              {submitting ? 'Sending Request...' : 'Submit Job Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
