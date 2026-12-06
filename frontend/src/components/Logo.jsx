import React from 'react';

export default function Logo({ compact = false, dark = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-900 shadow-sm ring-1 ring-white/10">
        <svg viewBox="0 0 40 40" className="h-7 w-7" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Bridge Arch connecting two pillars (Workers <-> Customers) */}
          <path
            d="M5 28H35"
            stroke="#F97316"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M7 28C7 17.5 12.8 12 20 12C27.2 12 33 17.5 33 28"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M13 28V16.5" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 28V12.5" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" />
          <path d="M27 28V16.5" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" />
          <circle cx="8" cy="11" r="2.5" fill="#F97316" />
          <circle cx="32" cy="11" r="2.5" fill="#38BDF8" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-navy-900'}`}>
            KAAM<span className="text-saffron-500">-SETU</span>
          </div>
          <div className={`text-[10px] font-medium tracking-wide ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
            Har Hunar Ki Pehchaan
          </div>
        </div>
      )}
    </div>
  );
}
