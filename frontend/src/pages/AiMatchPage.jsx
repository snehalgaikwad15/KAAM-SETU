import React, { useEffect, useState } from 'react';
import { Sparkles, Sliders, Cpu, CheckCircle2 } from 'lucide-react';
import api from '../utils/api';
import WorkerCard from '../components/WorkerCard';
import JobRequestModal from '../components/JobRequestModal';

const SAMPLE_PROMPTS = [
  'Need an experienced electrician in Pune with 3+ years experience for house wiring and MCB panel',
  'Looking for a plumber in Mumbai for bathroom leakage and sanitary fitting under ₹900/day',
  'Need modular kitchen carpenter in Mumbai with 5+ years experience',
  'Need a mason in Nagpur for vitrified floor tiling and granite work'
];

export default function AiMatchPage() {
  const [form, setForm] = useState({
    prompt: SAMPLE_PROMPTS[0],
    profession: '',
    skills: '',
    city: '',
    pinCode: '',
    minExperience: '',
    maxBudget: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);

  const runMatch = async (payload = form) => {
    setLoading(true);
    try {
      const { data } = await api.post('/ai/match', payload);
      setResult(data);
    } catch (err) {
      console.error('AI Match error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runMatch();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runMatch(form);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 p-8 text-white shadow-xl mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-saffron-500/20 px-3.5 py-1 text-xs font-bold text-saffron-300 border border-saffron-400/30 mb-3">
          <Cpu className="h-4 w-4" />
          Transparent Smart Recommendation Engine
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold">AI-Powered Worker Recommendations</h1>
        <p className="mt-2 text-slate-300 max-w-2xl text-sm sm:text-base">
          Describe your work requirement in plain language or refine criteria below. KAAM-SETU scores every local worker across profession, skill overlap, location proximity, experience, availability, and verified ratings.
        </p>

        {/* Sample quick prompts */}
        <div className="mt-5 flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sp, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                const next = { ...form, prompt: sp, profession: '', city: '', skills: '', minExperience: '', maxBudget: '' };
                setForm(next);
                runMatch(next);
              }}
              className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 text-xs text-left text-slate-100 transition"
            >
              ⚡ &ldquo;{sp.slice(0, 64)}...&rdquo;
            </button>
          ))}
        </div>
      </div>

      {/* Requirement Input Form */}
      <form onSubmit={handleSubmit} className="card-surface p-6 mb-8 space-y-4">
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-navy-800 mb-1.5">
            Describe Your Requirement (Natural Language)
          </label>
          <textarea
            rows={2}
            value={form.prompt}
            onChange={(e) => setForm({ ...form, prompt: e.target.value })}
            placeholder="Example: Need an electrician in Pune with 3 years experience for inverter and wiring"
            className="input-field"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <select
            value={form.profession}
            onChange={(e) => setForm({ ...form, profession: e.target.value })}
            className="input-field"
          >
            <option value="">Auto-detect Profession</option>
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
            type="text"
            placeholder="Override Skills (comma sep)"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="City (e.g. Pune)"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="PIN Code"
            value={form.pinCode}
            onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            placeholder="Min Exp (Yrs)"
            value={form.minExperience}
            onChange={(e) => setForm({ ...form, minExperience: e.target.value })}
            className="input-field"
          />
          <button type="submit" disabled={loading} className="btn-primary w-full">
            <Sparkles className="h-4 w-4" />
            {loading ? 'Matching...' : 'Find Best Matches'}
          </button>
        </div>
      </form>

      {/* Extracted Criteria Pill Bar */}
      {result && (
        <div className="mb-6 rounded-2xl bg-navy-50 border border-navy-100 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-extrabold text-navy-900">
              <Sliders className="h-4 w-4 text-saffron-500" />
              AI Detected Criteria:
            </span>
            {result.extractedCriteria?.profession && (
              <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-navy-800 border border-navy-100">
                Trade: {result.extractedCriteria.profession}
              </span>
            )}
            {result.extractedCriteria?.city && (
              <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-navy-800 border border-navy-100">
                City: {result.extractedCriteria.city}
              </span>
            )}
            {result.extractedCriteria?.minExperience > 0 && (
              <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-navy-800 border border-navy-100">
                Exp: {result.extractedCriteria.minExperience}+ yrs
              </span>
            )}
            {(result.extractedCriteria?.skills || []).map((sk, idx) => (
              <span key={idx} className="rounded-lg bg-saffron-50 px-2.5 py-1 font-semibold text-saffron-700 border border-saffron-200">
                Skill: {sk}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Engine: {result.engine}
          </span>
        </div>
      )}

      {/* Ranked Worker Recommendations */}
      <h2 className="text-xl font-extrabold text-navy-900 mb-4 flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-saffron-500" />
        AI-Powered Worker Recommendations
      </h2>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(result?.recommendations || []).map((worker) => (
            <WorkerCard
              key={worker._id}
              worker={worker}
              matchPercentage={worker.matchPercentage}
              matchReasons={worker.matchReasons}
              onContact={(w) => setSelectedWorker(w)}
            />
          ))}
        </div>
      )}

      <JobRequestModal
        worker={selectedWorker}
        isOpen={Boolean(selectedWorker)}
        matchScore={selectedWorker?.matchPercentage}
        onClose={() => setSelectedWorker(null)}
      />
    </div>
  );
}
