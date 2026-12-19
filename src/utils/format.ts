const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function toFaDigits(value: string | number): string {
  return String(value ?? '').replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function toEnDigits(value: string): string {
  return String(value ?? '')
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function parseNum(value: string): number {
  return Number(toEnDigits(value).replace(/[^\d.]/g, '')) || 0;
}

export function formatMoney(n: number): string {
  if (!n) return '—';
  return `${n.toLocaleString('fa-IR')} تومان`;
}

export function todayFa(): string {
  try {
    return new Date().toLocaleDateString('fa-IR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return new Date().toLocaleDateString('fa-IR');
  }
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
