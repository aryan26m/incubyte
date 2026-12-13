import { useState, type ReactNode } from 'react';
import {
  Bell,
  Calendar,
  Home,
  LogOut,
  MapPin,
  Search,
  Settings,
  ShieldCheck,
  Ticket
} from 'lucide-react';
import type { BookingItem, NavTab, User } from '../../types';

interface AppShellProps {
  user: User;
  activeTab: NavTab;
  bookings: BookingItem[];
  onTabChange: (tab: NavTab) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AppShell({
  user,
  activeTab,
  bookings,
  onTabChange,
  onLogout,
  children
}: AppShellProps) {
  const [showNotifs, setShowNotifs] = useState(false);

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Discover', icon: Home },
    { id: 'explore', label: 'Search', icon: Search },
    { id: 'bookings', label: 'My Bookings', icon: Ticket },
    { id: 'calendar', label: 'Schedule', icon: Calendar },
    { id: 'admin', label: user.role === 'admin' ? 'Admin' : 'Account', icon: Settings }
  ];

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');

  return (
    <div className="min-h-screen ambient-backdrop pb-28 md:pb-12">
      {/* Top Bar matching Location + Notification Bell motif from reference photos */}
      <header className="sticky top-0 z-30 bg-[#0B0A0F]/80 backdrop-blur-xl border-b border-white/8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onTabChange('home')}
            className="text-left group cursor-pointer min-w-0"
          >
            <span className="block text-[11px] font-medium text-[#9895A6]">Location</span>
            <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white group-hover:text-[#C8F560] transition whitespace-nowrap truncate">
              <MapPin className="w-3.5 h-3.5 text-[#8A7BFF] shrink-0" />
              <span className="truncate">4517 Washington Ave. Manchester</span>
            </span>
          </button>

          {/* Desktop Inline Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-[#15141D] border border-white/8 rounded-full p-1 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#C8F560] text-[#0B0A0F]'
                      : 'text-[#9895A6] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right User + Notification Bell */}
          <div className="relative flex items-center gap-2 shrink-0">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#15141D] border border-white/8 whitespace-nowrap">
              {user.role === 'admin' && (
                <ShieldCheck className="w-3.5 h-3.5 text-[#C8F560] shrink-0" />
              )}
              <span className="text-xs font-semibold text-white max-w-[140px] truncate">{user.name}</span>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#6D5DF6]/25 text-[#BEB5FF]">
                {user.role}
              </span>
            </div>

            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setShowNotifs((prev) => !prev)}
              className="relative w-10 h-10 rounded-full bg-[#15141D] hover:bg-[#1D1B28] border border-white/10 text-white flex items-center justify-center transition cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {confirmedBookings.length > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#C8F560]" />
              )}
            </button>

            <button
              type="button"
              aria-label="Sign out"
              onClick={onLogout}
              className="w-10 h-10 rounded-full bg-[#15141D] hover:bg-rose-500/20 border border-white/10 text-[#9895A6] hover:text-rose-300 flex items-center justify-center transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-12 w-72 rounded-2xl bg-[#15141D] border border-white/10 p-4 shadow-2xl space-y-2 z-40">
                <p className="text-xs font-bold text-white">Upcoming Passes</p>
                {confirmedBookings.length === 0 ? (
                  <p className="text-xs text-[#9895A6]">No active reservations yet.</p>
                ) : (
                  <div className="space-y-2">
                    {confirmedBookings.slice(0, 3).map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl bg-[#0B0A0F] border border-white/8 p-2.5 text-xs"
                      >
                        <p className="font-semibold text-white truncate">{b.event.name}</p>
                        <p className="text-[#C8F560] mt-0.5">
                          {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'} confirmed
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">{children}</main>

      {/* Signature 5-Icon Floating Pill Bottom Navigation Dock on mobile/tablet */}
      <div className="md:hidden fixed bottom-5 inset-x-0 z-40 flex justify-center pointer-events-none px-4">
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto flex items-center gap-2 px-2.5 py-2 rounded-full bg-[#1A1824]/95 backdrop-blur-xl border border-white/12 shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                onClick={() => onTabChange(item.id)}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer ${
                  active
                    ? 'bg-[#C8F560] text-[#0B0A0F] shadow-[0_4px_20px_rgba(200,245,96,0.35)] scale-105'
                    : 'bg-[#252233]/70 text-[#9895A6] hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
