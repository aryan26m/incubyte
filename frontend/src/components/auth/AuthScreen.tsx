import { useState, type FormEvent } from 'react';
import { Calendar, Lock, Mail, ShieldCheck, Sparkles, Ticket, User as UserIcon } from 'lucide-react';

interface AuthScreenProps {
  onLogin: (payload: { email: string; password: string }) => Promise<void>;
  onRegister: (payload: { name: string; email: string; password: string }) => Promise<void>;
}

export function AuthScreen({ onLogin, onRegister }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      setError(err instanceof Error ? err.message : 'Authentication failed');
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
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen ambient-backdrop flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-center">
        {/* Brand showcase matching dark neon-lime/violet aesthetic */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#1D1B28]/90 border border-white/10 text-xs font-medium text-[#C8F560]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Live Experiences & Instant Seating</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.1]">
              Discover, book &amp; manage <span className="text-[#C8F560]">live events</span>
            </h1>
            <p className="text-[#9895A6] text-base max-w-md leading-relaxed">
              Reserve front-row seats for concerts, conferences, sports finals, cinema nights, and
              immersive theatre in seconds.
            </p>
          </div>

          {/* Mini preview card echoing the reference design */}
          <div className="hidden sm:block rounded-3xl bg-[#15141D]/90 border border-white/10 p-4 shadow-2xl max-w-md">
            <div className="relative h-40 rounded-2xl overflow-hidden mb-3">
              <img
                src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80"
                alt="Concert stage"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#15141D] via-transparent to-black/30" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-xs text-white flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-[#C8F560]" />
                Upcoming Showcase
              </span>
              <span className="absolute bottom-3 left-3 px-3.5 py-1.5 rounded-full bg-[#C8F560] text-[#0B0A0F] text-xs font-bold">
                Join Event
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-white">Expo Paint &amp; Coatings Live</p>
                <p className="text-xs text-[#9895A6]">4517 Washington Ave. Manchester</p>
              </div>
              <span className="text-base font-extrabold text-white">$300.00</span>
            </div>
          </div>
        </div>

        {/* Auth Form Card */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl bg-[#15141D]/95 backdrop-blur-xl border border-white/10 p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#C8F560] text-[#0B0A0F] flex items-center justify-center">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#9895A6]">Eventify</span>
                  <h2 className="text-xl font-bold text-white">
                    {mode === 'login' ? 'Welcome back' : 'Create your pass'}
                  </h2>
                </div>
              </div>

              <div className="flex p-1 rounded-full bg-[#0B0A0F] border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    mode === 'login'
                      ? 'bg-[#C8F560] text-[#0B0A0F]'
                      : 'text-[#9895A6] hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    mode === 'register'
                      ? 'bg-[#C8F560] text-[#0B0A0F]'
                      : 'text-[#9895A6] hover:text-white'
                  }`}
                >
                  Create Account
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-[#9895A6] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#9895A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Taylor"
                      className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 pl-10 pr-4 py-3 text-sm text-white placeholder-[#5D5A6B] focus:outline-none focus:border-[#C8F560]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#9895A6] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#9895A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 pl-10 pr-4 py-3 text-sm text-white placeholder-[#5D5A6B] focus:outline-none focus:border-[#C8F560]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-[#9895A6] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#9895A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 pl-10 pr-4 py-3 text-sm text-white placeholder-[#5D5A6B] focus:outline-none focus:border-[#C8F560]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#C8F560] hover:bg-[#D5FA7C] disabled:opacity-60 text-[#0B0A0F] font-bold py-3.5 text-sm transition shadow-[0_8px_28px_rgba(200,245,96,0.25)] cursor-pointer"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In to Eventify'
                    : 'Register & Continue'}
              </button>
            </form>

            {/* Quick Demo Credentials for Reviewers */}
            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-xs font-medium text-[#9895A6] mb-3">Quick Demo Access</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickDemo('user@eventify.dev', 'User@123')}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#1D1B28] hover:bg-[#262335] border border-white/10 px-3 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#C8F560]" />
                  <span>Demo User</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickDemo('admin@eventify.dev', 'Admin@123')}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#6D5DF6]/20 hover:bg-[#6D5DF6]/30 border border-[#6D5DF6]/40 px-3 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#A497FF]" />
                  <span>Demo Admin</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
