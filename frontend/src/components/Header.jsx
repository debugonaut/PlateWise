import React from 'react';
import { LogOut } from 'lucide-react';

export default function Header({ user, onLogout }) {
  return (
    <header className="flex items-center justify-between gap-4 pb-6 pt-1 border-b border-neutral-200/80">
      {/* Brand Mark (Minimalist) */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-neutral-900 flex items-center justify-center text-white shadow-xs">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-4 h-4">
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
            <path d="M6 6h10" />
            <path d="M6 10h10" />
            <path d="M6 14h6" />
          </svg>
        </div>
        <span className="font-semibold text-lg tracking-tight text-neutral-900">
          PlateWise
        </span>
      </div>

      {user && (
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-100 border border-neutral-200/80 text-xs font-mono text-neutral-600 max-w-[220px] truncate">
            {user.name ? `${user.name} · ` : ''}
            {user.email}
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-mono text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </header>
  );
}
