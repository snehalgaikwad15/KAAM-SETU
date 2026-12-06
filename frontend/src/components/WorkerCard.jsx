import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Phone, Star, Sparkles, FolderGit2 } from 'lucide-react';
import VerificationBadge from './VerificationBadge';
import { resolveMediaUrl } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

export default function WorkerCard({ worker, onContact, matchPercentage, matchReasons }) {
  const { t } = useLanguage();

  const availabilityStyles = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Busy: 'bg-amber-50 text-amber-700 border-amber-200',
    'On Leave': 'bg-slate-100 text-slate-600 border-slate-200'
  };

  return (
    <div className="card-surface flex flex-col justify-between p-5 group">
      <div>
        {/* Top bar: Match % or Worker ID + Availability */}
        <div className="flex items-center justify-between gap-2 mb-3">
          {typeof matchPercentage === 'number' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-navy-800 to-saffron-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {matchPercentage}% AI Match
            </span>
          ) : (
            <span className="rounded-lg bg-navy-50 px-2.5 py-1 text-[11px] font-bold tracking-wide text-navy-800 border border-navy-100">
              {worker.workerId}
            </span>
          )}

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              availabilityStyles[worker.availabilityStatus] || availabilityStyles.Available
            }`}
          >
            {worker.availabilityStatus === 'Available'
              ? t.common.available
              : worker.availabilityStatus === 'Busy'
              ? t.common.busy
              : t.common.onLeave}
          </span>
        </div>

        {/* Profile Header */}
        <div className="flex items-start gap-3.5">
          <img
            src={resolveMediaUrl(worker.profilePhoto) || '/uploads/samples/worker-1.svg'}
            alt={worker.fullName}
            className="h-16 w-16 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-100"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-navy-900 truncate group-hover:text-saffron-600 transition-colors">
              {worker.fullName}
            </h3>
            <p className="text-sm font-semibold text-saffron-600">{worker.profession}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                {worker.experienceYears} {t.common.yrsExp}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {worker.city}
              </span>
            </div>
          </div>
        </div>

        {/* Verification & Rating Row */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <VerificationBadge status={worker.verificationStatus} />
          <div className="flex items-center gap-1 text-xs font-bold text-slate-700 bg-amber-50/70 px-2.5 py-1 rounded-full border border-amber-200/70">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            <span>{worker.averageRating ? worker.averageRating.toFixed(1) : 'New'}</span>
            {worker.totalReviews > 0 && (
              <span className="text-slate-500 font-normal">({worker.totalReviews})</span>
            )}
          </div>
        </div>

        {/* Skills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {(worker.skills || []).slice(0, 3).map((skill, idx) => (
            <span
              key={idx}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
          {(worker.skills || []).length > 3 && (
            <span className="rounded-lg bg-slate-50 px-2 py-1 text-xs font-medium text-slate-500">
              +{worker.skills.length - 3} more
            </span>
          )}
        </div>

        {/* AI Match Reasons */}
        {Array.isArray(matchReasons) && matchReasons.length > 0 && (
          <div className="mt-3 rounded-xl bg-navy-50/70 border border-navy-100 p-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-navy-700 mb-1">
              Why Recommended
            </p>
            <div className="flex flex-wrap gap-1">
              {matchReasons.map((r, i) => (
                <span key={i} className="text-[11px] font-medium text-navy-900 bg-white px-2 py-0.5 rounded-md border border-navy-100">
                  ✓ {r}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Info & Actions */}
      <div className="mt-4 pt-3.5 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs text-slate-600 mb-3">
          <span>
            <strong className="text-sm font-extrabold text-navy-900">₹{worker.expectedDailyWage}</strong>
            {t.common.perDay}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <FolderGit2 className="h-3.5 w-3.5" />
            {worker.portfolioCount || 0} Projects
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            to={`/workers/${worker.workerId || worker._id}`}
            className="btn-outline py-2 px-3 text-xs justify-center"
          >
            {t.common.viewProfile}
          </Link>
          <button
            type="button"
            onClick={() => onContact && onContact(worker)}
            className="btn-primary py-2 px-3 text-xs justify-center"
          >
            <Phone className="h-3.5 w-3.5" />
            {t.common.contactWorker}
          </button>
        </div>
      </div>
    </div>
  );
}
