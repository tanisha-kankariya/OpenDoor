import React from 'react';
import { ShieldCheck, WifiOff, Bot, Compass, HeartHandshake } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Footer({ student, onNavigate, lowBandwidth, onToggleLowBandwidth }) {
  return (
    <footer className="mt-12 border-t border-stone-200 bg-[#F7F4ED]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Mission */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <span className="text-base font-bold text-slate-900">
                Open<span className="text-teal-800">Door</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              “Your Future Shouldn’t Depend on Your Network.” Helping students discover scholarships, internships, fellowships, and mentorships with transparent eligibility.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
              <HeartHandshake className="h-3.5 w-3.5" />
              Access &amp; Career Mobility (PS 06)
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li>
                <button
                  onClick={() => onNavigate('discover')}
                  className="inline-flex items-center gap-1.5 hover:text-blue-600"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Explore Opportunities
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('buddy')}
                  className="inline-flex items-center gap-1.5 hover:text-blue-600"
                >
                  <Bot className="h-3.5 w-3.5" />
                  OpenDoor Buddy
                </button>
              </li>
              {student && (
                <>
                  <li>
                    <button
                      onClick={() => onNavigate('dashboard')}
                      className="hover:text-blue-600"
                    >
                      Personalized Dashboard
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigate('tracker')}
                      className="hover:text-blue-600"
                    >
                      Deadline Tracker
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigate('documents')}
                      className="hover:text-blue-600"
                    >
                      Document Checklist
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Opportunity Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Categories
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
              <li>Scholarships</li>
              <li>Internships</li>
              <li>Fellowships</li>
              <li>Competitions &amp; Hackathons</li>
              <li>Free Courses &amp; Certifications</li>
              <li>Mentorship Programmes</li>
            </ul>
          </div>

          {/* Trust & Accessibility */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Trust &amp; Accessibility
            </h3>
            <p className="flex items-start gap-1.5 text-xs text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Eligibility verdicts use verified rules separately from AI explanations. Opportunity entries are clearly labelled sample demo data.
              </span>
            </p>
            <button
              onClick={onToggleLowBandwidth}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                lowBandwidth
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <WifiOff className="h-3.5 w-3.5" />
              {lowBandwidth ? 'Low-Bandwidth Mode: On' : 'Enable Low-Bandwidth Mode'}
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} OpenDoor. Built for Nerds Room Impact-Driven Hackathon.</p>
          <p>Empowering every student, regardless of location or network.</p>
        </div>
      </div>
    </footer>
  );
}
