import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300 border-t border-navy-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1 space-y-4">
            <Logo dark />
            <p className="text-sm text-slate-400 leading-relaxed">
              Har Hunar Ki Pehchaan. Har Worker Ko Kaam. Building digital identity, verified portfolios, and direct work access for India&apos;s skilled workforce.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-3 py-1.5 text-xs text-saffron-400 font-semibold border border-navy-700">
              <ShieldCheck className="h-4 w-4" />
              Made for Bharat&apos;s Artisans
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/workers" className="hover:text-saffron-400 transition">Find Skilled Workers</Link></li>
              <li><Link to="/ai-match" className="hover:text-saffron-400 transition">AI Smart Recommendations</Link></li>
              <li><Link to="/register/worker" className="hover:text-saffron-400 transition">Register as a Worker</Link></li>
              <li><Link to="/register/customer" className="hover:text-saffron-400 transition">Customer Registration</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Portals</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/login" className="hover:text-saffron-400 transition">Worker Login</Link></li>
              <li><Link to="/login?role=customer" className="hover:text-saffron-400 transition">Customer Login</Link></li>
              <li><Link to="/login?role=admin" className="hover:text-saffron-400 transition">Admin Verification Portal</Link></li>
              <li><Link to="/workers/KS-PNQ-1001" className="hover:text-saffron-400 transition">Sample QR Profile (KS-PNQ-1001)</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-saffron-400 shrink-0" />
                Pune • Mumbai • Nashik • Nagpur
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-saffron-400 shrink-0" />
                +91 1800-120-7388 (Toll-Free Support)
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-saffron-400 shrink-0" />
                support@kaamsetu.in
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} KAAM-SETU Ecosystem. Empowering India&apos;s Informal Skilled Workforce.</p>
          <p>Platform Identity Verification is distinct from Government Trade Certification.</p>
        </div>
      </div>
    </footer>
  );
}
