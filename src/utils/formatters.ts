/**
 * Indian Rupee (INR) and localization formatting utilities
 */

export const formatINR = (amount: number, includeDecimals = false): string => {
  if (isNaN(amount) || amount === null || amount === undefined) return '₹0';

  const fixed = includeDecimals ? amount.toFixed(2) : Math.round(amount).toString();
  const parts = fixed.split('.');
  let integerPart = parts[0];
  const decimalPart = parts[1] ? `.${parts[1]}` : '';

  // Indian currency comma separation regex (last 3 digits, then groups of 2 digits)
  const isNegative = integerPart.startsWith('-');
  if (isNegative) {
    integerPart = integerPart.substring(1);
  }

  const lastThree = integerPart.substring(integerPart.length - 3);
  const otherNumbers = integerPart.substring(0, integerPart.length - 3);
  const formattedOther = otherNumbers !== '' ? otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' : '';

  return `${isNegative ? '-' : ''}₹${formattedOther}${lastThree}${decimalPart}`;
};

export const formatLakhs = (amount: number): string => {
  if (Math.abs(amount) >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (Math.abs(amount) >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return formatINR(amount);
};

export const formatDateIndian = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

/**
 * Privacy Shield Masking Utilities (Counter Shoulder-Surfing Defense)
 */
export const maskPhoneNumber = (phone: string, isMasked: boolean): string => {
  if (!isMasked || !phone) return phone;
  // e.g., "+91 98201 23456" -> "+91 98201 •••••"
  const clean = phone.trim();
  if (clean.length <= 6) return '••••••';
  const visiblePrefix = clean.substring(0, clean.length - 5);
  return `${visiblePrefix}•••••`;
};

export const maskEmail = (email: string, isMasked: boolean): string => {
  if (!isMasked || !email || !email.includes('@')) return email;
  const [user, domain] = email.split('@');
  if (user.length <= 2) return `•••@${domain}`;
  return `${user.substring(0, 2)}•••••@${domain}`;
};

/**
 * Simple cryptographic-style checksum for database snapshots
 */
export const generateChecksum = (data: string): string => {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return 'APX-CRC-' + Math.abs(hash).toString(16).toUpperCase();
};

