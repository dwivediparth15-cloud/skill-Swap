# SkillSwap Security Specification

## 1. Data Invariants
1. **Member & Wallet Parity**: Every member starts with 10 initial credits and has exactly one wallet document (`/wallets/{memberId}`).
2. **Ledger Integrity**: Wallet balance updates (`balance`, `totalEarned`, `totalSpent`) only occur inside atomic transactions accompanied by a deterministic `/transactions/{txId}` record (`BOOKING`, `REFUND`, `EARNING`).
3. **Self-Booking Prevention**: A booking's `learnerId` can never equal its `mentorId`.
4. **Slot Exclusivity**: A time slot (`/slots/{slotId}`) can be held by at most one active booking (`isBooked == true` and `bookingId == booking.id`).
5. **Terminal State Locking**: Once a booking reaches `COMPLETED` or `CANCELLED`, its `status`, `refundedAmount`, and `earnedCredited` flags are permanently locked.
6. **Single Rating per Completed Booking**: A rating (`/ratings/{bookingId}`) can only be created once for a `COMPLETED` booking with `stars` in `1..5`.
7. **Schema & Size Bounds**: Every document enforces exact key allowlists (`hasAll` + `hasOnly`), strict types, ID regexes (`^[a-zA-Z0-9_-]+$`), and string length limits.

## 2. Dirty Dozen Adversarial Payloads
1. **Oversized Document ID**: Creating `/offers/<1500-char-id>` -> rejected by `isValidId()`.
2. **Shadow Field Injection on Booking**: Sending `{ ...validBooking, isAdminOverride: true }` -> rejected by `keys().hasOnly(...)`.
3. **Negative Credit Cost Offer**: Creating an offer with `creditCost: -5` or `creditCost: 10` -> rejected by `creditCost >= 1 && creditCost <= 5`.
4. **Invalid Duration Offer**: Creating an offer with `durationMinutes: 45` -> rejected by `durationMinutes in [30, 60]`.
5. **Self-Booking Payload**: Creating `/bookings/{id}` where `learnerId == mentorId` -> rejected by `learnerId != mentorId`.
6. **Pre-Completed Booking Creation**: Creating a booking directly with `status: 'COMPLETED'` or `earnedCredited: true` -> rejected by `status == 'BOOKED' && earnedCredited == false`.
7. **Terminal Booking Mutation**: Updating a `CANCELLED` booking to `COMPLETED` -> rejected by `existing().status == 'BOOKED'`.
8. **Double Refund / Arbitrary Status Update**: Updating `bookings/{id}` with `refundedAmount: 999` -> rejected by `refundedAmount >= 0 && refundedAmount <= existing().creditCost`.
9. **Rating a Cancelled Booking**: Creating `/ratings/{bookingId}` when referenced booking has `status != 'COMPLETED'` -> rejected by `get(...)` check.
10. **Out-of-Bounds Rating Stars**: Creating `/ratings/{bookingId}` with `stars: 6` or `stars: 0` -> rejected by `stars >= 1 && stars <= 5`.
11. **Ledger Tampering (Delete Transaction)**: Deleting an entry in `/transactions/{txId}` -> rejected by `allow delete: if false`.
12. **Shadow Update on Offer**: Updating `/offers/{offerId}` with `{ title: 'Hacked' }` -> rejected because only `averageRating` and `ratingCount` may be updated via `affectedKeys().hasOnly(...)`.
