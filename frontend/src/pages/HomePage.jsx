import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Hammer,
  HardHat,
  Paintbrush,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
  Zap,
  Flame,
  Armchair,
  Quote
} from 'lucide-react';
import api from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import WorkerCard from '../components/WorkerCard';
import JobRequestModal from '../components/JobRequestModal';

const CATEGORIES = [
  { name: 'Electricians', query: 'Electrician', icon: Zap, color: 'bg-amber-50 text-amber-600 border-amber-200' },
  { name: 'Plumbers', query: 'Plumber', icon: Wrench, color: 'bg-sky-50 text-sky-600 border-sky-200' },
  { name: 'Carpenters', query: 'Carpenter', icon: Hammer, color: 'bg-orange-50 text-orange-600 border-orange-200' },
  { name: 'Painters', query: 'Painter', icon: Paintbrush, color: 'bg-pink-50 text-pink-600 border-pink-200' },
  { name: 'Masons', query: 'Mason', icon: HardHat, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  { name: 'Welders', query: 'Welder', icon: Flame, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  { name: 'Construction Workers', query: 'Construction Worker', icon: Briefcase, color: 'bg-slate-100 text-slate-700 border-slate-300' },
  { name: 'Furniture Craftsmen', query: 'Furniture Craftsman', icon: Armchair, color: 'bg-yellow-50 text-yellow-700 border-yellow-200' }
];

export default function HomePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [searchForm, setSearchForm] = useState({
    profession: '',
    skill: '',
    city: '',
    pinCode: ''
  });

  const [featuredWorkers, setFeaturedWorkers] = useState([]);
  const [recentWorkers, setRecentWorkers] = useState([]);
  const [stats, setStats] = useState({
    totalWorkers: 12,
    verifiedWorkers: 8,
    portfolioCount: 12,
    completedJobs: 3
  });
  const [selectedWorker, setSelectedWorker] = useState(null);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [featRes, recRes, statsRes] = await Promise.all([
          api.get('/workers?featured=true&limit=4'),
          api.get('/workers?sort=recently_joined&limit=4'),
          api.get('/workers/stats/platform')
        ]);
        setFeaturedWorkers(featRes.data.workers || []);
        setRecentWorkers(recRes.data.workers || []);
        if (statsRes.data) setStats(statsRes.data);
      } catch (err) {
        console.error('Failed to fetch homepage data:', err);
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.profession) params.set('profession', searchForm.profession);
    if (searchForm.skill) params.set('skill', searchForm.skill);
    if (searchForm.city) params.set('city', searchForm.city);
    if (searchForm.pinCode) params.set('pinCode', searchForm.pinCode);
    navigate(`/workers?${params.toString()}`);
  };

  return (
    <div className="bg-slate-50">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 text-white">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-saffron-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-saffron-400 border border-white/15 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                {t.hero.badge} • {t.brandTagline}
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]">
                {t.hero.heading}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                {t.hero.subheading}
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link to="/workers" className="btn-primary px-7 py-3.5 text-base shadow-lg shadow-saffron-500/25">
                  <Search className="h-5 w-5" />
                  {t.hero.ctaFind}
                </Link>
                <Link
                  to="/register/worker"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-bold text-navy-900 shadow-lg hover:bg-slate-100 transition-all"
                >
                  <QrCode className="h-5 w-5 text-saffron-500" />
                  {t.hero.ctaRegister}
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-3 text-xs sm:text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {t.hero.verifiedPill}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-saffron-400" />
                  AI-Powered Smart Matching
                </span>
              </div>
            </div>

            {/* Hero Illustration showing Indian Skilled Workers */}
            <div className="relative">
              <div className="rounded-3xl bg-white/10 p-4 backdrop-blur-md border border-white/15 shadow-2xl">
                <svg
                  viewBox="0 0 640 460"
                  className="w-full h-auto rounded-2xl"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="heroSky" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFF7ED" />
                      <stop offset="100%" stopColor="#EFF6FF" />
                    </linearGradient>
                  </defs>
                  <rect width="640" height="460" rx="24" fill="url(#heroSky)" />

                  {/* Bridge Arch Backdrop */}
                  <path
                    d="M40 340 Q320 140 600 340"
                    fill="none"
                    stroke="#F97316"
                    strokeWidth="10"
                    strokeLinecap="round"
                    opacity="0.28"
                  />
                  <line x1="40" y1="340" x2="600" y2="340" stroke="#0F294A" strokeWidth="6" opacity="0.2" />

                  {/* 5 Skilled Worker Cards inside Illustration */}
                  {/* 1. Electrician */}
                  <g transform="translate(48, 120)">
                    <rect width="102" height="150" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                    <circle cx="51" cy="52" r="24" fill="#FEF3C7" />
                    <path d="M48 34 L39 54 H52 L47 70 L62 49 H50 Z" fill="#F59E0B" />
                    <rect x="20" y="90" width="62" height="10" rx="5" fill="#0F294A" />
                    <text x="51" y="122" textAnchor="middle" fontFamily="Arial" fontSize="11" fontWeight="bold" fill="#EA580C">ELECTRICIAN</text>
                    <rect x="24" y="130" width="54" height="12" rx="6" fill="#DCFCE7" />
                    <text x="51" y="139" textAnchor="middle" fontFamily="Arial" fontSize="8" fontWeight="bold" fill="#15803D">QR VERIFIED</text>
                  </g>

                  {/* 2. Plumber */}
                  <g transform="translate(160, 74)">
                    <rect width="102" height="150" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                    <circle cx="51" cy="52" r="24" fill="#E0F2FE" />
                    <circle cx="51" cy="52" r="12" fill="none" stroke="#0284C7" strokeWidth="4" />
                    <rect x="20" y="90" width="62" height="10" rx="5" fill="#0F294A" />
                    <text x="51" y="122" textAnchor="middle" fontFamily="Arial" fontSize="11" fontWeight="bold" fill="#0284C7">PLUMBER</text>
                    <rect x="24" y="130" width="54" height="12" rx="6" fill="#EFF6FF" />
                    <text x="51" y="139" textAnchor="middle" fontFamily="Arial" fontSize="8" fontWeight="bold" fill="#1E40AF">PORTFOLIO</text>
                  </g>

                  {/* 3. Carpenter (Center Featured) */}
                  <g transform="translate(270, 44)">
                    <rect width="112" height="164" rx="20" fill="#0F294A" />
                    <circle cx="56" cy="54" r="26" fill="#F97316" />
                    <path d="M40 58 H72 M56 42 V72" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                    <rect x="22" y="96" width="68" height="10" rx="5" fill="#FFFFFF" />
                    <text x="56" y="128" textAnchor="middle" fontFamily="Arial" fontSize="11" fontWeight="bold" fill="#FDBA74">CARPENTER</text>
                    <rect x="22" y="138" width="68" height="14" rx="7" fill="#F97316" />
                    <text x="56" y="148" textAnchor="middle" fontFamily="Arial" fontSize="8" fontWeight="bold" fill="#FFFFFF">KS-BOM-1003</text>
                  </g>

                  {/* 4. Mason */}
                  <g transform="translate(392, 78)">
                    <rect width="102" height="150" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                    <circle cx="51" cy="52" r="24" fill="#D1FAE5" />
                    <rect x="35" y="42" width="32" height="20" rx="4" fill="#059669" />
                    <rect x="20" y="90" width="62" height="10" rx="5" fill="#0F294A" />
                    <text x="51" y="122" textAnchor="middle" fontFamily="Arial" fontSize="11" fontWeight="bold" fill="#059669">MASON</text>
                    <rect x="24" y="130" width="54" height="12" rx="6" fill="#DCFCE7" />
                    <text x="51" y="139" textAnchor="middle" fontFamily="Arial" fontSize="8" fontWeight="bold" fill="#15803D">5.0 ★ RATED</text>
                  </g>

                  {/* 5. Painter */}
                  <g transform="translate(502, 124)">
                    <rect width="102" height="150" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                    <circle cx="51" cy="52" r="24" fill="#FCE7F3" />
                    <rect x="38" y="40" width="26" height="16" rx="4" fill="#DB2777" />
                    <rect x="48" y="56" width="6" height="16" rx="2" fill="#9D174D" />
                    <rect x="20" y="90" width="62" height="10" rx="5" fill="#0F294A" />
                    <text x="51" y="122" textAnchor="middle" fontFamily="Arial" fontSize="11" fontWeight="bold" fill="#DB2777">PAINTER</text>
                    <rect x="24" y="130" width="54" height="12" rx="6" fill="#FFF7ED" />
                    <text x="51" y="139" textAnchor="middle" fontFamily="Arial" fontSize="8" fontWeight="bold" fill="#C2410C">AVAILABLE</text>
                  </g>

                  {/* Bottom Digital Bridge Strip */}
                  <rect x="48" y="362" width="544" height="64" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
                  <circle cx="88" cy="394" r="18" fill="#FFF7ED" />
                  <text x="88" y="399" textAnchor="middle" fontFamily="Arial" fontSize="16" fontWeight="bold" fill="#F97316">QR</text>
                  <text x="122" y="388" fontFamily="Arial" fontSize="14" fontWeight="bold" fill="#0F294A">Digital Worker Identity + Real Work Portfolio</text>
                  <text x="122" y="408" fontFamily="Arial" fontSize="11" fill="#64748B">Connecting Pune, Mumbai, Nashik, Nagpur &amp; across India</text>
                  <rect x="476" y="378" width="98" height="32" rx="10" fill="#F97316" />
                  <text x="525" y="398" textAnchor="middle" fontFamily="Arial" fontSize="11" fontWeight="bold" fill="#FFFFFF">96% AI Match</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH BAR SECTION */}
      <section className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6 lg:px-8 relative z-20">
        <form
          onSubmit={handleSearchSubmit}
          className="rounded-3xl bg-white p-5 sm:p-6 shadow-xl border border-slate-200/80"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-navy-800 flex items-center gap-2">
              <Search className="h-4 w-4 text-saffron-500" />
              {t.search.title}
            </h2>
            <Link to="/ai-match" className="text-xs font-bold text-saffron-600 hover:underline flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" /> Try AI Smart Match
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              value={searchForm.profession}
              onChange={(e) => setSearchForm({ ...searchForm, profession: e.target.value })}
              className="input-field"
            >
              <option value="">{t.search.professionPlaceholder}</option>
              {CATEGORIES.map((c) => (
                <option key={c.query} value={c.query}>
                  {c.query}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={searchForm.skill}
              onChange={(e) => setSearchForm({ ...searchForm, skill: e.target.value })}
              placeholder={t.search.skillPlaceholder}
              className="input-field"
            />
            <input
              type="text"
              value={searchForm.city}
              onChange={(e) => setSearchForm({ ...searchForm, city: e.target.value })}
              placeholder={t.search.cityPlaceholder}
              className="input-field"
            />
            <input
              type="text"
              value={searchForm.pinCode}
              onChange={(e) => setSearchForm({ ...searchForm, pinCode: e.target.value })}
              placeholder={t.search.pinPlaceholder}
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">
              <Search className="h-4 w-4" />
              {t.search.searchBtn}
            </button>
          </div>
        </form>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-extrabold text-navy-900">{t.categories.title}</h2>
          <p className="mt-2 text-slate-600">{t.categories.subtitle}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.query}
                to={`/workers?profession=${encodeURIComponent(cat.query)}`}
                className="card-surface p-5 flex flex-col items-center text-center group hover:-translate-y-1"
              >
                <div className={`mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border ${cat.color} group-hover:scale-110 transition-transform`}>
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-navy-900">{cat.name}</h3>
                <span className="mt-1 text-xs font-semibold text-saffron-600 inline-flex items-center gap-1 opacity-80 group-hover:opacity-100">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-white py-16 border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-navy-900">{t.howItWorks.title}</h2>
            <p className="mt-2 text-slate-600">{t.howItWorks.subtitle}</p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* For Workers */}
            <div className="rounded-3xl bg-navy-900 p-7 sm:p-8 text-white shadow-lg">
              <div className="inline-flex items-center gap-2 rounded-full bg-saffron-500 px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-4">
                {t.howItWorks.forWorkers}
              </div>
              <div className="space-y-4">
                {t.howItWorks.workerSteps.map((step, i) => (
                  <div key={i} className="flex gap-4 rounded-2xl bg-white/10 p-4 border border-white/10">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-saffron-500 font-extrabold text-white">
                      {i + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-base">{step.title}</h4>
                      <p className="text-sm text-slate-300 mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* For Customers */}
            <div className="rounded-3xl bg-saffron-50/70 p-7 sm:p-8 border border-saffron-200 shadow-sm">
              <div className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white mb-4">
                {t.howItWorks.forCustomers}
              </div>
              <div className="space-y-4">
                {t.howItWorks.customerSteps.map((step, i) => (
                  <div key={i} className="flex gap-4 rounded-2xl bg-white p-4 border border-saffron-100 shadow-sm">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-800 font-extrabold text-white">
                      {i + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-navy-900">{step.title}</h4>
                      <p className="text-sm text-slate-600 mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SKILLED WORKERS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">Top Rated Talent</span>
            <h2 className="text-3xl font-extrabold text-navy-900">Featured Skilled Workers</h2>
          </div>
          <Link to="/workers" className="btn-outline py-2.5 px-4 text-xs sm:text-sm">
            View All Workers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredWorkers.map((w) => (
            <WorkerCard key={w._id} worker={w} onContact={(worker) => setSelectedWorker(worker)} />
          ))}
        </div>
      </section>

      {/* RECENTLY ADDED WORKERS */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-navy-600">Growing Community</span>
            <h2 className="text-2xl font-extrabold text-navy-900">Recently Added Workers</h2>
          </div>
          <Link to="/workers?sort=recently_joined" className="text-sm font-bold text-saffron-600 hover:underline inline-flex items-center gap-1">
            Explore Latest Profiles <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recentWorkers.map((w) => (
            <WorkerCard key={w._id} worker={w} onContact={(worker) => setSelectedWorker(worker)} />
          ))}
        </div>
      </section>

      {/* WHY CHOOSE KAAM-SETU + TRUST & VERIFICATION */}
      <section id="about-us" className="bg-white py-16 border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-1 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">Why KAAM-SETU?</span>
              <h2 className="text-3xl font-extrabold text-navy-900">Built for Dignity, Proof &amp; Direct Hiring</h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Most local artisans lose high-paying opportunities because they lack a formal digital CV. KAAM-SETU gives every worker a permanent QR Identity Card and visual portfolio.
              </p>
            </div>
            <div className="lg:col-span-2 grid gap-5 sm:grid-cols-2">
              {[
                {
                  icon: QrCode,
                  title: 'QR Digital Identity Card',
                  desc: 'Every worker receives a downloadable ID card with a scannable QR code linked to their live verified profile.'
                },
                {
                  icon: Award,
                  title: 'Real Work Portfolio',
                  desc: 'Photos of completed wiring, carpentry, tiling, and painting speak louder than plain text resumes.'
                },
                {
                  icon: Sparkles,
                  title: 'AI Smart Matching',
                  desc: 'Transparent match percentage scoring based on profession, skills, city proximity, experience, and availability.'
                },
                {
                  icon: ShieldCheck,
                  title: 'Verified Job Reviews',
                  desc: 'Only customers with a Completed job request can submit verified 1–5 star ratings to protect worker credibility.'
                }
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="rounded-2xl border border-slate-200 p-5 bg-slate-50/70">
                    <Icon className="h-7 w-7 text-saffron-500 mb-3" />
                    <h3 className="font-bold text-navy-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trust & Verification Clarity Box */}
          <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-8 text-white grid gap-6 lg:grid-cols-[1.5fr_1fr] items-center">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-400/30">
                <ShieldCheck className="h-4 w-4" />
                Honest Verification Framework
              </div>
              <h3 className="text-2xl font-extrabold">{t.trust.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{t.trust.subtitle}</p>
            </div>
            <div className="grid gap-3 text-xs">
              <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
                <strong className="text-emerald-300 block mb-0.5">✓ Platform Identity Verification</strong>
                Manual admin inspection of submitted masked Aadhaar, PAN, or Shramik ID documents. Never auto-approved.
              </div>
              <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
                <strong className="text-saffron-300 block mb-0.5">★ Professional / Govt Certification</strong>
                Workers may separately upload ITI or Skill India certificates, displayed clearly alongside their portfolio.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Registered Skilled Workers', value: `${stats.totalWorkers}+`, icon: Users },
            { label: 'Platform Verified Profiles', value: `${stats.verifiedWorkers}+`, icon: ShieldCheck },
            { label: 'Portfolio Projects Showcased', value: `${stats.portfolioCount}+`, icon: Briefcase },
            { label: 'Cities Across Maharashtra', value: '4+ Hubs', icon: Sparkles }
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="card-surface p-6 text-center">
                <Icon className="h-7 w-7 text-saffron-500 mx-auto mb-2" />
                <div className="text-3xl font-extrabold text-navy-900">{stat.value}</div>
                <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-navy-900 text-center mb-8">
          Voices from Workers &amp; Customers
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              quote:
                'Earlier I had to wait at the local naka every morning. With my KAAM-SETU QR ID card and wiring portfolio, society residents call me directly.',
              author: 'Rajesh Kulkarni',
              role: 'Verified Electrician • Pune (KS-PNQ-1001)'
            },
            {
              quote:
                'The AI Smart Match recommended Suresh within seconds for our bathroom leakage issue. Seeing his real past work photos gave us instant confidence.',
              author: 'Ananya Kulkarni',
              role: 'Homeowner • Kothrud, Pune'
            },
            {
              quote:
                'For our commercial contracting sites in Mumbai, comparing carpenters by experience, daily wage, and verified reviews saves hours.',
              author: 'Rohit Sharma',
              role: 'Civil Contractor • Andheri, Mumbai'
            }
          ].map((item, idx) => (
            <div key={idx} className="card-surface p-6 flex flex-col justify-between">
              <div>
                <Quote className="h-7 w-7 text-saffron-400 mb-3" />
                <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100">
                <p className="text-sm font-bold text-navy-900">{item.author}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact / Job Request Modal */}
      <JobRequestModal
        worker={selectedWorker}
        isOpen={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
      />
    </div>
  );
}
