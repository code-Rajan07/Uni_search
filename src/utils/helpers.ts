export function calculateDaysRemaining(deadlineDateStr: string): {
  days: number;
  text: string;
  urgency: 'overdue' | 'critical' | 'warning' | 'normal' | 'future';
} {
  if (!deadlineDateStr) {
    return { days: 0, text: 'No deadline set', urgency: 'future' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(deadlineDateStr);
  deadline.setHours(0, 0, 0, 0);

  const diffTime = deadline.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      days: diffDays,
      text: `${Math.abs(diffDays)}d overdue`,
      urgency: 'overdue',
    };
  }
  if (diffDays === 0) {
    return {
      days: 0,
      text: 'Due Today',
      urgency: 'critical',
    };
  }
  if (diffDays <= 7) {
    return {
      days: diffDays,
      text: `${diffDays}d left`,
      urgency: 'critical',
    };
  }
  if (diffDays <= 30) {
    return {
      days: diffDays,
      text: `${diffDays}d left`,
      urgency: 'warning',
    };
  }
  if (diffDays <= 90) {
    return {
      days: diffDays,
      text: `${diffDays}d left`,
      urgency: 'normal',
    };
  }
  return {
    days: diffDays,
    text: `${diffDays}d left`,
    urgency: 'future',
  };
}

export function formatDate(dateString: string): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatCurrency(amount: number | undefined, currency = 'USD'): string {
  if (amount === undefined || isNaN(amount)) return '—';
  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    CHF: 'CHF ',
    CAD: 'CA$',
    SGD: 'S$',
    AUD: 'A$',
  };
  const sym = symbols[currency] || `${currency} `;
  return `${sym}${amount.toLocaleString()}`;
}

export function getTierBadgeStyle(tier: 'reach' | 'target' | 'safety'): {
  bg: string;
  text: string;
  border: string;
  label: string;
} {
  switch (tier) {
    case 'reach':
      return {
        bg: 'bg-rose-950/40',
        text: 'text-rose-300',
        border: 'border-rose-800/40',
        label: 'Reach',
      };
    case 'target':
      return {
        bg: 'bg-sky-950/40',
        text: 'text-sky-300',
        border: 'border-sky-800/40',
        label: 'Target',
      };
    case 'safety':
      return {
        bg: 'bg-emerald-950/40',
        text: 'text-emerald-300',
        border: 'border-emerald-800/40',
        label: 'Safety',
      };
  }
}

export function getDecisionBadgeStyle(decision?: string): {
  bg: string;
  text: string;
  border: string;
  label: string;
} {
  switch (decision) {
    case 'accepted':
      return {
        bg: 'bg-emerald-950/60',
        text: 'text-emerald-300',
        border: 'border-emerald-700/50',
        label: 'Admitted',
      };
    case 'rejected':
      return {
        bg: 'bg-red-950/60',
        text: 'text-red-300',
        border: 'border-red-800/50',
        label: 'Rejected',
      };
    case 'waitlisted':
      return {
        bg: 'bg-amber-950/60',
        text: 'text-amber-300',
        border: 'border-amber-700/50',
        label: 'Waitlisted',
      };
    case 'deferred':
      return {
        bg: 'bg-blue-950/60',
        text: 'text-blue-300',
        border: 'border-blue-700/50',
        label: 'Deferred',
      };
    default:
      return {
        bg: 'bg-zinc-800/60',
        text: 'text-zinc-300',
        border: 'border-zinc-700/40',
        label: 'Pending Decision',
      };
  }
}

export function generateId(prefix = 'item'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
}
