'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Bell, User as UserIcon, LogOut, ChevronDown, ShieldCheck, Menu } from 'lucide-react';
import { User } from '../lib/types';

interface HeaderProps {
  user: User | null;
  unreadCount?: number;
  onLogout: () => void;
  onToggleSidebar?: () => void;
}

export default function Header({ user, unreadCount = 0, onLogout, onToggleSidebar }: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-line px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
      <div className="flex items-center gap-4">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-ivory text-charcoal md:hidden"
          >
            <Menu size={20} />
          </button>
        )}

        {/* Global Search Bar */}
        <div className="relative w-64 lg:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search orders, products, customers..."
            className="w-full pl-10 pr-4 py-2 bg-ivory border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-plum text-charcoal"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <Link
          href="/notifications"
          className="relative p-2 rounded-xl hover:bg-ivory text-charcoal transition-colors"
          title="Notifications"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
              {unreadCount}
            </span>
          )}
        </Link>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-ivory transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-plum text-gold font-bold flex items-center justify-center font-serif text-sm shadow">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-charcoal leading-none">{user?.name || 'Administrator'}</p>
              <span className="text-[10px] text-plum font-semibold bg-gold/20 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                {user?.role || 'Super Admin'}
              </span>
            </div>
            <ChevronDown size={16} className="text-gray-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-charcoal">{user?.name}</p>
                <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-xs text-charcoal hover:bg-ivory transition-colors"
              >
                <UserIcon size={16} /> Account Settings
              </Link>
              <Link
                href="/staff"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-xs text-charcoal hover:bg-ivory transition-colors"
              >
                <ShieldCheck size={16} /> Staff & Permissions
              </Link>
              <div className="border-t border-gray-100 my-1" />
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout();
                }}
                className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
