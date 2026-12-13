import { ShieldAlert, Sparkles, Ticket, User as UserIcon } from 'lucide-react';
import type { BookingItem, User } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { AnimatedNumber, Badge, Button, Card } from '../ui';

interface AccountViewProps {
  user: User;
  bookings: BookingItem[];
  onLogout: () => void;
  onGoToBookings: () => void;
}

export function AccountView({
  user,
  bookings,
  onLogout,
  onGoToBookings
}: AccountViewProps) {
  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  const totalPasses = confirmed.reduce((sum, b) => sum + b.tickets, 0);
  const totalSpent = confirmed.reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <Card elevated className="p-6 sm:p-8 max-w-xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#7c6bff]/30 to-[#c8f560]/20 border border-white/15 flex items-center justify-center text-[#c8f560] shrink-0">
            <UserIcon className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-[#f7f7fb] truncate">{user.name}</h2>
            <p className="text-xs text-[#938ea8] truncate">{user.email}</p>
          </div>
        </div>

        <Badge variant="violet" className="uppercase tracking-wider">
          <Sparkles className="w-3 h-3" aria-hidden="true" />
          Member Pass
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#0a0a0f]/75 border border-white/8 p-3.5">
          <p className="text-[11px] text-[#938ea8]">Active</p>
          <p className="text-xl font-extrabold text-white mt-0.5">
            <AnimatedNumber value={confirmed.length} animateOnMount />
          </p>
        </div>
        <div className="rounded-2xl bg-[#0a0a0f]/75 border border-white/8 p-3.5">
          <p className="text-[11px] text-[#938ea8]">Passes</p>
          <p className="text-xl font-extrabold text-[#c8f560] mt-0.5">
            <AnimatedNumber value={totalPasses} animateOnMount />
          </p>
        </div>
        <div className="rounded-2xl bg-[#0a0a0f]/75 border border-white/8 p-3.5">
          <p className="text-[11px] text-[#938ea8]">Total Paid</p>
          <p className="text-xl font-extrabold text-[#b6abff] mt-0.5">
            <AnimatedNumber value={totalSpent} formatter={formatCurrency} animateOnMount />
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-[#0a0a0f]/80 border border-white/10 p-4 flex items-start gap-3 text-xs text-[#aba7bd]">
        <ShieldAlert className="w-5 h-5 text-[#a99eff] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          You are signed in as a standard <strong className="text-white">Member</strong>. Event
          creation, updates, deletion, and seat allocation require an Admin account.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button variant="secondary" onClick={onGoToBookings}>
          <Ticket className="w-4 h-4 text-[#c8f560]" aria-hidden="true" />
          <span>View My Bookings</span>
        </Button>
        <Button variant="primary" onClick={onLogout}>
          Sign Out / Switch Account
        </Button>
      </div>
    </Card>
  );
}
