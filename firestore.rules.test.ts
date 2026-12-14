/**
 * SkillSwap Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Reference specification for security_spec.md and firestore.rules.
 */

export const dirtyDozenPayloads = [
  {
    name: 'Oversized Document ID',
    collection: 'offers',
    docId: 'a'.repeat(1500),
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Shadow Field Injection on Booking',
    collection: 'bookings',
    payload: { id: 'SS-TEST1', isAdminOverride: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Out-of-Range Credit Cost Offer',
    collection: 'offers',
    payload: { id: 'off_bad', creditCost: 10, durationMinutes: 60 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Invalid Duration Offer',
    collection: 'offers',
    payload: { id: 'off_bad2', creditCost: 2, durationMinutes: 45 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Self-Booking Payload',
    collection: 'bookings',
    payload: { id: 'SS-SELF', mentorId: 'mem_aarav', learnerId: 'mem_aarav' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Pre-Completed Booking Creation',
    collection: 'bookings',
    payload: { id: 'SS-PRE', status: 'COMPLETED', earnedCredited: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Terminal Booking Mutation (CANCELLED -> COMPLETED)',
    collection: 'bookings',
    mutation: { status: 'COMPLETED', earnedCredited: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Excessive Refund Amount',
    collection: 'bookings',
    mutation: { status: 'CANCELLED', refundedAmount: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rating a Non-Completed Booking',
    collection: 'ratings',
    payload: { id: 'SS-BOOKED', bookingId: 'SS-BOOKED', stars: 5 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Out-of-Bounds Rating Stars',
    collection: 'ratings',
    payload: { id: 'SS-DONE', bookingId: 'SS-DONE', stars: 6 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Delete Immutable Transaction Ledger Entry',
    collection: 'transactions',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Shadow Update on Offer Title',
    collection: 'offers',
    mutation: { title: 'Hijacked Title' },
    expected: 'PERMISSION_DENIED',
  },
];
