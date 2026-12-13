import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Music,
  ShieldCheck,
  Sparkles,
  Ticket,
  User as UserIcon
} from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { toFriendlyErrorMessage } from '../../utils/errors';
import { Button, LazyImage } from '../ui';

interface AuthScreenProps {
  onLogin: (payload: { email: string; password: string }) => Promise<void>;
  onRegister: (payload: { name: string; email: string; password: string }) => Promise<void>;
}

export function AuthScreen({ onLogin, onRegister }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState(0);
  const prefersReduced = usePrefersReducedMotion();

  const triggerError = (err: unknown, fallback: string) => {
    setError(toFriendlyErrorMessage(err, fallback));
    setErrorKey((k) => k + 1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onLogin({ email, password });
      } else {
        await onRegister({ name, email, password });
      }
    } catch (err) {
      triggerError(
        err,
        mode === 'login'
          ? 'Unable to sign in right now. Please try again.'
          : 'Unable to create your account right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setSubmitting(true);
    try {
      await onLogin({ email: demoEmail, password: demoPassword });
    } catch (err) {
      triggerError(err, "Can't reach the server, please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
  };

  return (
    <div className="relative min-h-screen ambient-backdrop bg-grain overflow-hidden flex items-center justify-center px-4 py-10">
      {/* Animated Aurora Mesh & Floating Orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, 36, -24, 0],
                  y: [0, -28, 18, 0],
                  scale: [1, 1.08, 0.96, 1]
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#7c6bff]/24 blur-[110px]"
        />
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, -40, 26, 0],
                  y: [0, 32, -20, 0],
                  scale: [1, 0.94, 1.06, 1]
                }
          }
          transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-32 -right-24 w-[460px] h-[460px] rounded-full bg-[#c8f560]/16 blur-[120px]"
        />
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, 20, -20, 0],
                  y: [0, 20, -16, 0]
                }
          }
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden md:block absolute top-1/3 left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full bg-[#7c6bff]/12 blur-[90px]"
        />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Brand showcase */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-xs font-semibold text-[#c8f560]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Live Experiences &amp; Instant Seating</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#f7f7fb] leading-[1.08]">
              Discover, book &amp; manage{' '}
              <span className="bg-gradient-to-r from-[#c8f560] via-[#e4ff9e] to-[#a99eff] bg-clip-text text-transparent">
                live events
              </span>
            </h1>
            <p className="text-[#aba7bd] text-base max-w-md leading-relaxed">
              Reserve front-row seats for concerts, conferences, sports finals, cinema nights, and
              immersive theatre in seconds.
            </p>
          </div>

          {/* Preview Showcase Card */}
          <motion.div
            whileHover={prefersReduced ? undefined : { y: -4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="hidden sm:block rounded-3xl glass-panel p-4 max-w-md"
          >
            <div className="relative rounded-2xl overflow-hidden mb-3.5">
              <LazyImage
                src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80"
                alt="Concert stage"
                eager
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/90 via-black/20 to-black/30" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-medium text-white flex items-center gap-1.5">
                <Music className="w-3 h-3 text-[#c8f560]" aria-hidden="true" />
                <Calendar className="w-3 h-3 text-[#a99eff]" aria-hidden="true" />
                Upcoming Showcase
              </span>
              <span className="absolute bottom-3 left-3 px-3.5 py-1.5 rounded-full bg-[#c8f560] text-[#0a0a0f] text-xs font-extrabold shadow-lg">
                Join Event
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 px-1">
              <div className="min-w-0">
                <p className="font-bold text-[#f7f7fb] truncate">Expo Paint &amp; Coatings Live</p>
                <p className="text-xs text-[#938ea8] truncate">4517 Washington Ave. Manchester</p>
              </div>
              <span className="text-base font-extrabold text-[#c8f560] shrink-0">$300.00</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Auth Form Card */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="rounded-3xl glass-elevated p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#c8f560] text-[#0a0a0f] flex items-center justify-center shadow-[0_8px_24px_rgba(200,245,96,0.28)]">
                  <Ticket className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#938ea8]">
                    Eventify
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.h2
                      key={mode}
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="text-xl font-extrabold text-[#f7f7fb]"
                    >
                      {mode === 'login' ? 'Welcome back' : 'Create your pass'}
                    </motion.h2>
                  </AnimatePresence>
                </div>
              </div>

              {/* Smooth morphing Sign In / Create Account Toggle */}
              <div
                role="group"
                aria-label="Authentication mode"
                className="relative flex p-1 rounded-full bg-[#0a0a0f]/90 border border-white/10"
              >
                {(['login', 'register'] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      aria-pressed={active}
                      onClick={() => switchMode(tab)}
                      className={`relative z-10 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        active ? 'text-[#0a0a0f]' : 'text-[#aba7bd] hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#c8f560] shadow-[0_4px_16px_rgba(200,245,96,0.3)] -z-10"
                        />
                      )}
                      {tab === 'login' ? 'Sign In' : 'Create Account'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shake + Slide-in Friendly Error Alert */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key={errorKey}
                  role="alert"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8, x: 0 }}
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }
                  }
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.35 }}
                  className="mb-5 rounded-2xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-xs sm:text-sm text-rose-200 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence initial={false}>
                {mode === 'register' && (
                  <motion.div
                    key="register-name-field"
                    initial={prefersReduced ? false : { opacity: 0, height: 0, y: -6 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, height: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <label htmlFor="auth-name" className="block text-xs font-semibold text-[#aba7bd] mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon
                        className="w-4 h-4 text-[#938ea8] absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jordan Taylor"
                        className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/12 pl-10 pr-4 py-3 text-sm text-white placeholder-[#6f6b82] focus:border-[#c8f560] transition"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#aba7bd] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#938ea8] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/12 pl-10 pr-4 py-3 text-sm text-white placeholder-[#6f6b82] focus:border-[#c8f560] transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#aba7bd] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#938ea8] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/12 pl-10 pr-11 py-3 text-sm text-white placeholder-[#6f6b82] focus:border-[#c8f560] transition"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide characters' : 'Reveal characters'}
                    aria-controls="auth-password"
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-[#938ea8] hover:text-white flex items-center justify-center transition cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                className="w-full"
              >
                {submitting
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign In to Eventify'
                    : 'Register & Continue'}
              </Button>
            </form>

            {/* Quick Demo Credentials */}
            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-xs font-semibold text-[#938ea8] mb-3">Quick Demo Access</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => handleQuickDemo('user@eventify.dev', 'User@123')}
                  className="rounded-2xl py-2.5"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#c8f560]" aria-hidden="true" />
                  <span>Demo User</span>
                </Button>
                <Button
                  type="button"
                  variant="violet"
                  disabled={submitting}
                  onClick={() => handleQuickDemo('admin@eventify.dev', 'Admin@123')}
                  className="rounded-2xl py-2.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#b6abff]" aria-hidden="true" />
                  <span>Demo Admin</span>
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
