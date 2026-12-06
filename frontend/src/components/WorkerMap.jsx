import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation, Star } from 'lucide-react';
import { resolveMediaUrl } from '../utils/api';
import VerificationBadge from './VerificationBadge';

/**
 * Interactive Location-Based Worker Discovery Map (Maharashtra & India Hubs)
 * Plots workers accurately by latitude/longitude coordinates without requiring external map API keys.
 */
export default function WorkerMap({ workers = [], onContact }) {
  const [selected, setSelected] = useState(workers[0] || null);

  // Bounding box roughly covering Maharashtra & nearby hubs (lat: 16.0 - 22.0, lng: 72.2 - 80.2)
  const minLat = 16.2;
  const maxLat = 21.8;
  const minLng = 72.4;
  const maxLng = 80.0;

  const projectCoord = (lat = 18.52, lng = 73.85) => {
    const clampedLat = Math.max(minLat, Math.min(maxLat, lat));
    const clampedLng = Math.max(minLng, Math.min(maxLng, lng));
    const x = ((clampedLng - minLng) / (maxLng - minLng)) * 84 + 8; // %
    const y = ((maxLat - clampedLat) / (maxLat - minLat)) * 78 + 11; // %
    return { x, y };
  };

  const cityHubs = [
    { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 },
    { name: 'Nashik', lat: 19.9975, lng: 73.7898 },
    { name: 'Nagpur', lat: 21.1458, lng: 79.0882 },
    { name: 'Aurangabad', lat: 19.8762, lng: 75.3433 },
    { name: 'Kolhapur', lat: 16.705, lng: 74.2433 }
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      {/* Map Canvas */}
      <div className="relative h-[440px] w-full overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 shadow-inner">
        {/* Subtle Grid */}
        <svg className="absolute inset-0 h-full w-full opacity-40" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="mapgrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#CBD5E1" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#mapgrid)" />
          {/* Stylized regional contour */}
          <path
            d="M 100 180 Q 220 90 420 110 T 720 80 L 760 220 Q 580 320 340 360 T 110 290 Z"
            fill="#E0F2FE"
            fillOpacity="0.6"
            stroke="#93C5FD"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        </svg>

        {/* Top Map Header */}
        <div className="absolute top-4 left-4 z-10 rounded-xl bg-white/95 backdrop-blur px-3.5 py-2 shadow-sm border border-slate-200 flex items-center gap-2 text-xs font-bold text-navy-900">
          <Navigation className="h-4 w-4 text-saffron-500" />
          Location-Based Worker Discovery ({workers.length} Workers Mapped)
        </div>

        {/* City Hub Labels */}
        {cityHubs.map((hub) => {
          const pos = projectCoord(hub.lat, hub.lng);
          return (
            <div
              key={hub.name}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              <div className="rounded-md bg-white/75 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border border-slate-200/70">
                {hub.name}
              </div>
            </div>
          );
        })}

        {/* Worker Pins */}
        {workers.map((w) => {
          const pos = projectCoord(w.coordinates?.lat, w.coordinates?.lng);
          const isSelected = selected?._id === w._id;
          return (
            <button
              key={w._id}
              type="button"
              onClick={() => setSelected(w)}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              title={`${w.fullName} - ${w.profession} (${w.city})`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-md transition-all cursor-pointer ${
                isSelected
                  ? 'bg-saffron-500 text-white scale-110 ring-4 ring-saffron-200 z-30'
                  : 'bg-navy-800 text-white hover:bg-saffron-500 hover:scale-105'
              }`}
            >
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="hidden sm:inline max-w-[90px] truncate">{w.profession}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Worker Detail Drawer */}
      <div className="card-surface p-6 flex flex-col justify-between">
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-navy-50 px-2.5 py-1 text-xs font-bold text-navy-800">
                {selected.workerId}
              </span>
              <VerificationBadge status={selected.verificationStatus} />
            </div>

            <div className="flex items-center gap-4">
              <img
                src={resolveMediaUrl(selected.profilePhoto) || '/uploads/samples/worker-1.svg'}
                alt={selected.fullName}
                className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
              />
              <div>
                <h3 className="text-lg font-bold text-navy-900">{selected.fullName}</h3>
                <p className="text-sm font-semibold text-saffron-600">{selected.profession}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selected.city}, PIN {selected.pinCode} • {selected.experienceYears} yrs exp
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{selected.bio}</p>

            <div className="flex flex-wrap gap-1.5">
              {(selected.skills || []).slice(0, 5).map((s, i) => (
                <span key={i} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {s}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm">
              <span className="font-bold text-navy-900">₹{selected.expectedDailyWage}/day</span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                <Star className="h-4 w-4 fill-amber-400" />
                {selected.averageRating ? selected.averageRating.toFixed(1) : 'New'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link to={`/workers/${selected.workerId}`} className="btn-outline py-2.5 text-xs justify-center">
                View Full Profile
              </Link>
              <button
                type="button"
                onClick={() => onContact && onContact(selected)}
                className="btn-primary py-2.5 text-xs justify-center"
              >
                Contact / Hire
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            Click a map pin to preview worker details.
          </div>
        )}
      </div>
    </div>
  );
}
