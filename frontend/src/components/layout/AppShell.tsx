import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { BookingItem, NavTab, User } from '../../types';
import { formatFullDateTime } from '../../utils/formatters';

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
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Discover', icon: Home },
    { id: 'explore', label: 'Search', icon: Search },
    { id: 'bookings', label: 'My Bookings', icon: Ticket },
    { id: 'calendar', label: 'Schedule', icon: Calendar },
    { id: 'admin', label: user.role === 'admin' ? 'Admin' : 'Account', icon: Settings }
  ];

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');

  useEffect(() => {
    if (!showNotifs) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(event.target as Node)
      ) {
        setShowNotifs(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowNotifs(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [showNotifs]);

  return (
    <div className="min-h-screen ambient-backdrop bg-grain pb-28 md:pb-14">
      {/* Sticky Glassmorphic Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#0a0a0f]/75 backdrop-blur-xl border-b border-white/8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onTabChange('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
          >
            <span className="w-9 h-9 rounded-xl bg-[#c8f560] text-[#0a0a0f] flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(200,245,96,0.25)]">
              <Ticket className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-medium text-[#938ea8] leading-tight">
                Eventify • Location
              </span>
              <span className="flex items-center gap-1 text-xs sm:text-sm font-bold text-[#f7f7fb] group-hover:text-[#c8f560] transition whitespace-nowrap truncate">
                <MapPin className="w-3.5 h-3.5 text-[#a99eff] shrink-0" aria-hidden="true" />
                <span className="truncate">4517 Washington Ave. Manchester</span>
              </span>
            </span>
          </button>

          {/* Desktop Inline Pill Tabs with Shared layoutId Indicator */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 bg-[#14131c]/90 border border-white/10 rounded-full p-1 shrink-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onTabChange(item.id)}
                  className={`relative z-10 px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'text-[#0a0a0f]' : 'text-[#aba7bd] hover:text-[#f7f7fb]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#c8f560] shadow-[0_4px_18px_rgba(200,245,96,0.28)] -z-10"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'bookings' && confirmedBookings.length > 0 && (
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                        active ? 'bg-[#0a0a0f]/15 text-[#0a0a0f]' : 'bg-[#c8f560]/20 text-[#c8f560]'
                      }`}
                    >
                      {confirmedBookings.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User Pill, Notification Bell & Logout */}
          <div ref={notifContainerRef} className="relative flex items-center gap-2 shrink-0">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#14131c]/90 border border-white/10 whitespace-nowrap">
              {user.role === 'admin' && (
                <ShieldCheck className="w-3.5 h-3.5 text-[#c8f560] shrink-0" aria-hidden="true" />
              )}
              <span className="text-xs font-semibold text-[#f7f7fb] max-w-[130px] truncate">
                {user.name}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#7c6bff]/25 text-[#c8beff]">
                {user.role}
              </span>
            </div>

            <motion.button
              type="button"
              aria-label="Notifications"
              aria-expanded={showNotifs}
              whileHover={prefersReduced ? undefined : { scale: 1.05 }}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              onClick={() => setShowNotifs((prev) => !prev)}
              className="relative w-10 h-10 rounded-full bg-[#14131c] hover:bg-[#1e1c2a] border border-white/10 text-white flex items-center justify-center transition cursor-pointer"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {confirmedBookings.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c8f560] opacity-65" />
                  <span className="relative inline-flex items-center justify-center rounded-full h-4 min-w-[16px] px-1 bg-[#c8f560] text-[#0a0a0f] text-[10px] font-extrabold">
                    {confirmedBookings.length}
                  </span>
                </span>
              )}
            </motion.button>

            <motion.button
              type="button"
              aria-label="Sign out"
              whileHover={prefersReduced ? undefined : { scale: 1.05 }}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              onClick={onLogout}
              className="w-10 h-10 rounded-full bg-[#14131c] hover:bg-rose-500/20 border border-white/10 text-[#aba7bd] hover:text-rose-200 flex items-center justify-center transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </motion.button>

            <AnimatePresence>
              {showNotifs && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className="absolute right-0 top-12 w-80 rounded-3xl glass-elevated p-4 space-y-3 z-50"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#f7f7fb]">
                      Upcoming Passes
                    </p>
                    <span className="text-[11px] font-semibold text-[#c8f560]">
                      {confirmedBookings.length} active
                    </span>
                  </div>
                  {confirmedBookings.length === 0 ? (
                    <div className="rounded-2xl bg-[#0a0a0f]/75 border border-white/8 p-3.5 text-xs text-[#938ea8]">
                      No active reservations yet. Book an event to unlock your digital pass.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {confirmedBookings.slice(0, 3).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setShowNotifs(false);
                            onTabChange('bookings');
                          }}
                          className="w-full text-left rounded-2xl bg-[#0a0a0f]/80 hover:bg-[#1c1a27] border border-white/8 hover:border-[#c8f560]/35 p-3 text-xs transition cursor-pointer"
                        >
                          <p className="font-bold text-white truncate">{b.event.name}</p>
                          <div className="flex items-center justify-between gap-2 mt-1">
                            <span className="text-[#c8f560] font-semibold">
                              {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'} confirmed
                            </span>
                            <span className="text-[10px] text-[#938ea8] truncate">
                              {formatFullDateTime(b.event.dateTime)}
                            </span>
                          </div>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setShowNotifs(false);
                          onTabChange('bookings');
                        }}
                        className="w-full py-2 rounded-full bg-[#c8f560]/12 hover:bg-[#c8f560]/20 text-xs font-bold text-[#c8f560] transition cursor-pointer"
                      >
                        View all bookings
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-6">{children}</main>

      {/* Mobile Floating Bottom Tab Dock */}
      <div className="md:hidden fixed bottom-4 inset-x-0 z-40 flex justify-center pointer-events-none px-3">
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-full glass-elevated max-w-[344px] w-full"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => onTabChange(item.id)}
                className={`relative flex-1 h-11 rounded-full flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  active ? 'text-[#0a0a0f]' : 'text-[#938ea8] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#c8f560] shadow-[0_4px_20px_rgba(200,245,96,0.35)] -z-10"
                  />
                )}
                <motion.span
                  animate={
                    prefersReduced
                      ? undefined
                      : { scale: active ? 1.12 : 1, y: active ? -1 : 0 }
                  }
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="relative flex items-center justify-center"
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  {item.id === 'bookings' && confirmedBookings.length > 0 && !active && (
                    <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#c8f560]" />
                  )}
                </motion.span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
