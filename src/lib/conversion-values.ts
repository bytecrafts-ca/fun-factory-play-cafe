/**
 * Default CAD values for Google Ads / GA4 conversions.
 * Conservative estimates a professional Ads manager would use for ROAS.
 *
 * Primary (optimize / ROAS): party booked, contact lead, phone lead
 * Secondary (observe): booking clicks, tickets, membership, gift card
 */
export const conversionValues = {
  /** Confirmed party booking (thank-you?booked=1). Near Active Fun package. */
  partyPurchase: 499,

  /** Website contact form / party inquiry lead. */
  contactLead: 45,

  /** Phone tap / click-to-call from the site. */
  phoneLead: 30,

  /** Email / Instagram tap (weaker than phone). */
  softContact: 15,

  /** Click through to Ovatu party booking (intent, not booked). */
  partyBookingClick: 40,

  /** Click through to drop-in tickets / timetable. */
  ticketClick: 15,

  /** Membership / pass click. */
  membershipClick: 25,

  /** Gift card click. */
  giftCardClick: 20,
} as const;

export type ConversionValueKey = keyof typeof conversionValues;
