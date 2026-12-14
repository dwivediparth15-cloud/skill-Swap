export function formatSessionDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const opts: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
  };
  return `${start.toLocaleTimeString('en-US', opts)} – ${end.toLocaleTimeString('en-US', opts)}`;
}

export function formatSingleTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getRefundPreview(creditCost: number, startTimeIso: string): {
  refundAmount: number;
  isFullRefund: boolean;
  hoursRemaining: number;
} {
  const hoursRemaining = (new Date(startTimeIso).getTime() - Date.now()) / (1000 * 60 * 60);
  if (hoursRemaining >= 2) {
    return {
      refundAmount: creditCost,
      isFullRefund: true,
      hoursRemaining,
    };
  }
  return {
    refundAmount: Math.floor(creditCost * 0.5),
    isFullRefund: false,
    hoursRemaining,
  };
}
