import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, CheckCircle2, HardHat, Plus, X } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const PROFESSIONS = [
  'Electrician',
  'Plumber',
  'Carpenter',
  'Painter',
  'Mason',
  'Welder',
  'Construction Worker',
  'Furniture Craftsman'
];

const LANGUAGES_LIST = ['Hindi', 'Marathi', 'English', 'Gujarati', 'Kannada', 'Tamil', 'Telugu'];

export default function WorkerRegisterPage() {
  const { t } = useLanguage();
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    profession: 'Electrician',
    experienceYears: '3',
    state: 'Maharashtra',
    city: 'Pune',
    pinCode: '',
    fullAddress: '',
    expectedDailyWage: '850',
    availabilityStatus: 'Available',
    bio: ''
  });
  const [skills, setSkills] = useState(['House Wiring', 'Switchboard Repair']);
  const [skillInput, setSkillInput] = useState('');
  const [languagesKnown, setLanguagesKnown] = useState(['Hindi', 'Marathi']);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };

  const toggleLanguage = (langName) => {
    if (languagesKnown.includes(langName)) {
      setLanguagesKnown(languagesKnown.filter((l) => l !== langName));
    } else {
      setLanguagesKnown([...languagesKnown, langName]);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('skills', JSON.stringify(skills));
      fd.append('languagesKnown', JSON.stringify(languagesKnown));
      if (photoFile) {
        fd.append('profilePhoto', photoFile);
      } else {
        fd.append('presetPhoto', '/uploads/samples/worker-1.svg');
      }

      const { data } = await api.post('/auth/register/worker', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      loginSuccess(data.token, data.user, data.profile);
      navigate('/dashboard/worker');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="card-surface p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-50 px-3 py-1 text-xs font-bold text-saffron-700 border border-saffron-200 mb-2">
              <HardHat className="h-3.5 w-3.5" /> Digital Identity Onboarding
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">{t.workerReg.title}</h1>
            <p className="text-sm text-slate-600 mt-1">{t.workerReg.subtitle}</p>
          </div>
          <Link to="/login" className="text-xs font-bold text-navy-700 hover:text-saffron-600">
            Already registered? Login →
          </Link>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Photo */}
          <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-slate-50 p-4 border border-slate-200">
            <img
              src={photoPreview || '/uploads/samples/worker-1.svg'}
              alt="Preview"
              className="h-20 w-20 rounded-2xl object-cover border border-slate-300 bg-white"
            />
            <div className="space-y-1.5">
              <label className="btn-outline py-2 px-4 text-xs cursor-pointer">
                <Camera className="h-4 w-4 text-saffron-500" />
                Upload Profile Photo
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
              <p className="text-[11px] text-slate-500">
                Shown on your Digital QR Identity Card. JPG/PNG up to 5MB.
              </p>
            </div>
          </div>

          {/* Personal Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g., Suresh Patil"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
              <input
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="10-digit mobile number"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="worker@example.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="input-field"
              />
            </div>
          </div>

          {/* Profession, Experience, Wage, Availability */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Profession *</label>
              <select
                value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
                className="input-field"
              >
                {PROFESSIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Years of Experience *</label>
              <input
                type="number"
                required
                min="0"
                max="55"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Expected Daily Wage (₹) *</label>
              <input
                type="number"
                required
                min="200"
                value={form.expectedDailyWage}
                onChange={(e) => setForm({ ...form, expectedDailyWage: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Availability Status *</label>
              <select
                value={form.availabilityStatus}
                onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
                className="input-field"
              >
                <option value="Available">Available</option>
                <option value="Busy">Busy</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          {/* Skills Tags */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Skills (Add your specialties)</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type a skill (e.g., Inverter Setup, MCB Panel) & click Add"
                className="input-field flex-1"
              />
              <button type="button" onClick={addSkill} className="btn-navy px-4 text-xs">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 rounded-xl bg-navy-50 px-3 py-1 text-xs font-bold text-navy-800 border border-navy-100"
                >
                  {s}
                  <button type="button" onClick={() => setSkills(skills.filter((x) => x !== s))}>
                    <X className="h-3.5 w-3.5 text-slate-500 hover:text-red-600" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Location */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
              <input
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Pune / Mumbai / Nashik / Nagpur"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">6-Digit PIN Code *</label>
              <input
                required
                minLength={6}
                maxLength={6}
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                placeholder="411038"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Address / Landmark *</label>
            <input
              required
              value={form.fullAddress}
              onChange={(e) => setForm({ ...form, fullAddress: e.target.value })}
              placeholder="Street, Area, Locality"
              className="input-field"
            />
          </div>

          {/* Languages Known */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Languages Known</label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES_LIST.map((l) => {
                const active = languagesKnown.includes(l);
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => toggleLanguage(l)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold border transition ${
                      active
                        ? 'bg-saffron-500 text-white border-saffron-500'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">About Your Work Experience</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Briefly describe your work experience, tools you use, and areas you serve..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
            <CheckCircle2 className="h-5 w-5" />
            {loading ? 'Creating Digital Worker Identity...' : t.workerReg.submit}
          </button>
        </form>
      </div>
    </div>
  );
}
