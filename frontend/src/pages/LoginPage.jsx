import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, ShieldCheck, UserCheck, HardHat, Briefcase } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'worker';

  const [roleTab, setRoleTab] = useState(['worker', 'customer', 'admin'].includes(initialRole) ? initialRole : 'worker');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const submitLogin = async (loginEmail, loginPassword, targetRole) => {
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', {
        email: loginEmail,
        password: loginPassword,
        expectedRole: targetRole
      });
      loginSuccess(data.token, data.user, data.profile);
      if (data.user.role === 'worker') navigate('/dashboard/worker');
      else if (data.user.role === 'customer') navigate('/dashboard/customer');
      else navigate('/dashboard/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitLogin(email, password, roleTab);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2 items-center">
        {/* Left Info Panel */}
        <div className="rounded-3xl bg-gradient-to-br from-navy-900 to-navy-800 p-8 text-white shadow-xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-saffron-500/20 px-3 py-1 text-xs font-bold text-saffron-300 border border-saffron-400/30">
            <ShieldCheck className="h-4 w-4" /> Secure Role-Based Access
          </span>
          <h1 className="text-3xl font-extrabold leading-tight">
            Welcome Back to KAAM-SETU
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Sign in to access your Digital Worker Identity Card, showcase completed work projects, send direct job requests, or manage platform verifications.
          </p>

          <div className="space-y-3 pt-2">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs font-bold text-saffron-300">Digital Worker QR Identity</div>
              <p className="text-xs text-slate-300 mt-1">
                Download your verified Worker ID card with a scannable QR profile link.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs font-bold text-saffron-300">Direct Job Requests &amp; Portfolios</div>
              <p className="text-xs text-slate-300 mt-1">
                Connect directly with homeowners, contractors, and local businesses without middlemen.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs font-bold text-saffron-300">English • हिन्दी • मराठी</div>
              <p className="text-xs text-slate-300 mt-1">
                Switch languages anytime from the top navigation bar for effortless accessibility.
              </p>
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="card-surface p-7 sm:p-8 space-y-6">
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1.5">
            {[
              { id: 'worker', label: 'Worker', icon: HardHat },
              { id: 'customer', label: 'Customer', icon: Briefcase },
              { id: 'admin', label: 'Admin', icon: ShieldCheck }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setRoleTab(tab.id);
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                    roleTab === tab.id ? 'bg-navy-800 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-navy-900 capitalize">{roleTab} Login</h2>
            <p className="text-sm text-slate-500 mt-1">Sign in with your registered email and password.</p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              <KeyRound className="h-4 w-4" />
              {loading ? 'Signing In...' : `Login as ${roleTab.charAt(0).toUpperCase() + roleTab.slice(1)}`}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 space-y-2 text-center text-sm">
            <p className="text-slate-600">New to KAAM-SETU? Create a free account:</p>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/register/worker" className="btn-outline py-2.5 text-xs justify-center">
                <UserCheck className="h-4 w-4 text-saffron-500" /> Register Worker
              </Link>
              <Link to="/register/customer" className="btn-outline py-2.5 text-xs justify-center">
                <Briefcase className="h-4 w-4 text-navy-700" /> Register Customer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
