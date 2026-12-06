import React from 'react';
import { CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function VerificationBadge({ status = 'Not Verified', showNote = false }) {
  const { t } = useLanguage();

  if (status === 'Verified') {
    return (
      <span
        title="Platform Identity Verified (Admin reviewed ID submission — not a government trade license)"
        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200"
      >
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        {t.common.verified}
        {showNote && <span className="font-normal text-emerald-600 ml-1">(Platform ID)</span>}
      </span>
    );
  }

  if (status === 'Verification Pending') {
    return (
      <span
        title="Worker has submitted documents; awaiting manual admin verification"
        className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 border border-amber-200"
      >
        <Clock className="h-3.5 w-3.5 text-amber-600" />
        {t.common.pending}
      </span>
    );
  }

  return (
    <span
      title="Worker has not completed platform document verification yet"
      className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 border border-slate-200"
    >
      <ShieldAlert className="h-3.5 w-3.5 text-slate-500" />
      {t.common.notVerified}
    </span>
  );
}
