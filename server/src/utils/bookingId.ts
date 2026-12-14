import crypto from 'crypto';

export function generateBookingId(): string {
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `SS-${timePart}${randomPart}`;
}

export function generateSafeId(prefix: string): string {
  const randomPart = crypto.randomBytes(4).toString('hex');
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}
