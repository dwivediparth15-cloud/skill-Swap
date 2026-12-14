export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function isFutureIso(isoString: string, nowMs = Date.now()): boolean {
  const parsed = new Date(isoString).getTime();
  return Number.isFinite(parsed) && parsed > nowMs;
}

export function rangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  const a0 = new Date(startA).getTime();
  const a1 = new Date(endA).getTime();
  const b0 = new Date(startB).getTime();
  const b1 = new Date(endB).getTime();
  return a0 < b1 && b0 < a1;
}

export function hoursUntil(targetIso: string, nowMs = Date.now()): number {
  const targetMs = new Date(targetIso).getTime();
  return (targetMs - nowMs) / (1000 * 60 * 60);
}

export function calculateCancellationRefund(
  creditCost: number,
  startTimeIso: string,
  nowMs = Date.now(),
): { refundAmount: number; fullRefund: boolean; hoursRemaining: number } {
  const hoursRemaining = hoursUntil(startTimeIso, nowMs);
  if (hoursRemaining >= 2) {
    return {
      refundAmount: creditCost,
      fullRefund: true,
      hoursRemaining,
    };
  }
  return {
    refundAmount: Math.floor(creditCost * 0.5),
    fullRefund: false,
    hoursRemaining,
  };
}
