import React, { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, MapPin, Briefcase, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import VerificationBadge from './VerificationBadge';
import { resolveMediaUrl } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

export default function DigitalIdCard({ worker }) {
  const qrWrapRef = useRef(null);
  const { t } = useLanguage();

  if (!worker) return null;

  const profileUrl = `${window.location.origin}/workers/${worker.workerId}`;

  const handleDownloadIdCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 960, 560);

    // Header bar
    const grad = ctx.createLinearGradient(0, 0, 960, 0);
    grad.addColorStop(0, '#091B33');
    grad.addColorStop(1, '#143561');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 118);

    // Saffron accent strip
    ctx.fillStyle = '#F97316';
    ctx.fillRect(0, 118, 960, 8);

    // Brand Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('KAAM-SETU', 36, 56);
    ctx.fillStyle = '#FDBA74';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText('DIGITAL WORKER IDENTITY CARD • HAR HUNAR KI PEHCHAAN', 36, 88);

    // Worker ID Pill
    ctx.fillStyle = '#F97316';
    ctx.fillRect(700, 34, 224, 48);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText(worker.workerId || 'KS-IND-1000', 724, 66);

    // Main Details
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText(worker.fullName || '', 230, 195);

    ctx.fillStyle = '#EA580C';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText(worker.profession || '', 230, 234);

    ctx.fillStyle = '#334155';
    ctx.font = '20px Arial, sans-serif';
    ctx.fillText(`Experience: ${worker.experienceYears || 0} Years`, 230, 282);
    ctx.fillText(`Location: ${worker.city}, ${worker.state} (${worker.pinCode})`, 230, 316);
    ctx.fillText(`Verification: ${worker.verificationStatus}`, 230, 350);

    ctx.fillStyle = '#0F294A';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('Top Skills:', 230, 400);
    ctx.fillStyle = '#475569';
    ctx.font = '18px Arial, sans-serif';
    ctx.fillText((worker.skills || []).slice(0, 4).join(' • '), 230, 430);

    // Footer text
    ctx.fillStyle = '#64748B';
    ctx.font = '15px Arial, sans-serif';
    ctx.fillText(`Scan QR or visit: ${profileUrl}`, 36, 520);

    // Avatar box placeholder + image draw if loaded
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(36, 165, 165, 185);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 165, 165, 185);

    const finalizeDownload = () => {
      // Grab QR canvas
      const qrCanvas = qrWrapRef.current?.querySelector('canvas');
      if (qrCanvas) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(722, 168, 200, 200);
        ctx.strokeStyle = '#E2E8F0';
        ctx.strokeRect(722, 168, 200, 200);
        ctx.drawImage(qrCanvas, 736, 182, 172, 172);
        ctx.fillStyle = '#0F294A';
        ctx.font = 'bold 14px Arial, sans-serif';
        ctx.fillText('SCAN FOR LIVE PROFILE', 738, 392);
      }

      const link = document.createElement('a');
      link.download = `${worker.workerId || 'kaamsetu-id'}-card.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    const imgUrl = resolveMediaUrl(worker.profilePhoto);
    if (imgUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.drawImage(img, 36, 165, 165, 185);
        finalizeDownload();
      };
      img.onerror = finalizeDownload;
      img.src = imgUrl;
    } else {
      finalizeDownload();
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg max-w-2xl">
        {/* Card Header */}
        <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-navy-700 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3 border-b-4 border-saffron-500">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-saffron-400">
              KAAM-SETU • Digital Worker Identity
            </p>
            <p className="text-[11px] text-slate-300">Har Hunar Ki Pehchaan. Har Worker Ko Kaam.</p>
          </div>
          <div className="rounded-xl bg-saffron-500 px-3.5 py-1.5 text-sm font-extrabold tracking-wider text-white shadow">
            {worker.workerId}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 grid gap-6 sm:grid-cols-[1fr_auto] items-center">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <img
              src={resolveMediaUrl(worker.profilePhoto) || '/uploads/samples/worker-1.svg'}
              alt={worker.fullName}
              className="h-28 w-28 rounded-2xl object-cover border-2 border-navy-100 shadow-sm bg-slate-100 shrink-0"
            />
            <div className="space-y-2">
              <div>
                <h3 className="text-xl font-extrabold text-navy-900">{worker.fullName}</h3>
                <p className="text-sm font-bold text-saffron-600">{worker.profession}</p>
              </div>

              <VerificationBadge status={worker.verificationStatus} showNote />

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 pt-1">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Briefcase className="h-3.5 w-3.5 text-navy-500" />
                  {worker.experienceYears} {t.common.yrsExp}
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-navy-500" />
                  {worker.city}, {worker.pinCode}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {(worker.skills || []).slice(0, 4).map((sk, idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-semibold text-navy-800"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <div ref={qrWrapRef} className="bg-white p-2 rounded-xl shadow-sm">
              <QRCodeCanvas value={profileUrl} size={124} level="M" includeMargin={false} />
            </div>
            <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-navy-800">
              Scan Public Profile
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-500 truncate max-w-md">{profileUrl}</span>
          <div className="flex items-center gap-2">
            <Link
              to={`/workers/${worker.workerId}`}
              className="inline-flex items-center gap-1 font-semibold text-navy-700 hover:text-saffron-600"
            >
              Open Profile <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <button type="button" onClick={handleDownloadIdCard} className="btn-primary">
        <Download className="h-4 w-4" />
        {t.common.downloadIdCard}
      </button>
    </div>
  );
}
