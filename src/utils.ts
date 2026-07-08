import { Member, Payment } from './types';

// Helper to format date with structure: e.g. "16 Apr, 04:28 pm"
export function formatDateTime(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return '';
  
  const optionsDay: Intl.DateTimeFormatOptions = { day: 'numeric' };
  const optionsMonth: Intl.DateTimeFormatOptions = { month: 'short' };
  const optionsTime: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
  
  const day = d.toLocaleDateString('en-US', optionsDay);
  const month = d.toLocaleDateString('en-US', optionsMonth);
  let timeStr = d.toLocaleTimeString('en-US', optionsTime).toLowerCase();
  
  // Format to match exactly "16 Apr, 04:28 pm" style
  return `${day} ${month}, ${timeStr}`;
}

export function getTodayDateString(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Calculate days remaining. If days remaining <= 0, member is due (expired).
export function calculateDaysLeft(startDateStr: string, tenureDays: number, todayStr: string): number {
  const start = new Date(startDateStr + 'T00:00:00');
  const today = new Date(todayStr + 'T00:00:00');
  
  const timeDiff = today.getTime() - start.getTime();
  const daysPassed = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  
  return Math.max(-999, tenureDays - daysPassed);
}

// Sparkline/activity list from the screenshot
export const INITIAL_MEMBERS: Member[] = [];

export function getMemberPayments(member: Member): Payment[] {
  if (member.payments && member.payments.length > 0) {
    return member.payments;
  }
  
  const planName = member.tenure % 30 === 0 
    ? `${member.tenure / 30} Month${member.tenure / 30 > 1 ? 's' : ''} Plan` 
    : `${member.tenure} Days Plan`;

  let payDate = member.createdAt;
  if (!payDate && member.startDate) {
    try {
      payDate = new Date(member.startDate + 'T12:00:00').toISOString();
    } catch (e) {
      payDate = new Date().toISOString();
    }
  }

  return [
    {
      id: `pay_default_${member.id}`,
      type: 'REGISTRATION',
      date: payDate || new Date().toISOString(),
      planType: planName,
      amount: member.daysFee,
      duration: member.tenure
    }
  ];
}


