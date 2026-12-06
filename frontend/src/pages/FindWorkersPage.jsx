import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, LayoutGrid, Map as MapIcon, RotateCcw, Search, Sparkles } from 'lucide-react';
import api from '../utils/api';
import WorkerCard from '../components/WorkerCard';
import WorkerMap from '../components/WorkerMap';
import JobRequestModal from '../components/JobRequestModal';

const PROFESSIONS = [
  'All',
  'Electrician',
  'Plumber',
  'Carpenter',
  'Painter',
  'Mason',
  'Welder',
  'Construction Worker',
  'Furniture Craftsman'
];

export default function FindWorkersPage() {
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    profession: searchParams.get('profession') || 'All',
    skill: searchParams.get('skill') || '',
    city: searchParams.get('city') || '',
    pinCode: searchParams.get('pinCode') || '',
    minExperience: '',
    availability: 'All',
    minRating: '',
    verificationStatus: 'All',
    sort: searchParams.get('sort') || 'highest_rated'
  });

  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [selectedWorker, setSelectedWorker] = useState(null);

  const fetchWorkers = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v && v !== 'All') params.set(k, v);
      });
      const { data } = await api.get(`/workers?${params.toString()}`);
      setWorkers(data.workers || []);
    } catch (err) {
      console.error('Error loading workers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const handleApplyFilters = (e) => {
    e?.preventDefault();
    fetchWorkers(filters);
  };

  const handleReset = () => {
    const clean = {
      q: '',
      profession: 'All',
      skill: '',
      city: '',
      pinCode: '',
      minExperience: '',
      availability: 'All',
      minRating: '',
      verificationStatus: 'All',
      sort: 'highest_rated'
    };
    setFilters(clean);
    fetchWorkers(clean);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Smart Worker Discovery
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Filter verified skilled workers by trade, skills, city, PIN code, experience, and ratings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/ai-match" className="btn-primary py-2.5 px-4 text-xs sm:text-sm">
            <Sparkles className="h-4 w-4" />
            AI Smart Match
          </Link>
          <div className="inline-flex rounded-xl border border-slate-300 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                viewMode === 'grid' ? 'bg-navy-800 text-white' : 'text-slate-600'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                viewMode === 'map' ? 'bg-navy-800 text-white' : 'text-slate-600'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Map
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <form onSubmit={handleApplyFilters} className="card-surface p-5 mb-8 space-y-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy-800">
            <Filter className="h-4 w-4 text-saffron-500" /> Search &amp; Filter Workers
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-saffron-600"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            placeholder="Keyword / Name / Worker ID"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            className="input-field"
          />
          <select
            value={filters.profession}
            onChange={(e) => setFilters({ ...filters, profession: e.target.value })}
            className="input-field"
          >
            {PROFESSIONS.map((p) => (
              <option key={p} value={p}>
                {p === 'All' ? 'All Professions' : p}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Skill (e.g. Wiring, Tiling)"
            value={filters.skill}
            onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="City (e.g. Pune, Mumbai)"
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="PIN Code (e.g. 411038)"
            value={filters.pinCode}
            onChange={(e) => setFilters({ ...filters, pinCode: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={filters.minExperience}
            onChange={(e) => setFilters({ ...filters, minExperience: e.target.value })}
            className="input-field"
          >
            <option value="">Any Experience</option>
            <option value="2">2+ Years Experience</option>
            <option value="5">5+ Years Experience</option>
            <option value="8">8+ Years Experience</option>
            <option value="10">10+ Years Experience</option>
          </select>

          <select
            value={filters.availability}
            onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
            className="input-field"
          >
            <option value="All">Any Availability</option>
            <option value="Available">Available Now</option>
            <option value="Busy">Busy</option>
          </select>

          <select
            value={filters.minRating}
            onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
            className="input-field"
          >
            <option value="">Any Rating</option>
            <option value="4">4.0★ &amp; above</option>
            <option value="4.5">4.5★ &amp; above</option>
          </select>

          <select
            value={filters.verificationStatus}
            onChange={(e) => setFilters({ ...filters, verificationStatus: e.target.value })}
            className="input-field"
          >
            <option value="All">All Verification States</option>
            <option value="Verified">Platform Verified Only</option>
            <option value="Verification Pending">Verification Pending</option>
            <option value="Not Verified">Not Verified</option>
          </select>

          <div className="flex gap-2">
            <select
              value={filters.sort}
              onChange={(e) => {
                const updated = { ...filters, sort: e.target.value };
                setFilters(updated);
                fetchWorkers(updated);
              }}
              className="input-field flex-1"
            >
              <option value="highest_rated">Sort: Highest Rated</option>
              <option value="most_experienced">Sort: Most Experienced</option>
              <option value="recently_joined">Sort: Recently Joined</option>
              <option value="lowest_wage">Sort: Lowest Daily Wage</option>
            </select>
            <button type="submit" className="btn-navy px-4">
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Results Count */}
      <div className="mb-4 flex items-center justify-between text-sm text-slate-600">
        <span>
          Showing <strong className="text-navy-900">{workers.length}</strong> skilled workers
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : workers.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-3">
          <p className="text-lg font-bold text-navy-900">No workers matched your exact filters</p>
          <p className="text-sm text-slate-500">
            Try clearing a few filters or use our AI Smart Match to find closely related trades nearby.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button type="button" onClick={handleReset} className="btn-outline text-xs">
              Reset Filters
            </button>
            <Link to="/ai-match" className="btn-primary text-xs">
              <Sparkles className="h-4 w-4" /> Open AI Smart Match
            </Link>
          </div>
        </div>
      ) : viewMode === 'map' ? (
        <WorkerMap workers={workers} onContact={(w) => setSelectedWorker(w)} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {workers.map((worker) => (
            <WorkerCard
              key={worker._id}
              worker={worker}
              onContact={(w) => setSelectedWorker(w)}
            />
          ))}
        </div>
      )}

      <JobRequestModal
        worker={selectedWorker}
        isOpen={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
      />
    </div>
  );
}
