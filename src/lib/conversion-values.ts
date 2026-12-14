/**
 * Default CAD values for Google Ads / GA4 conversions.
 * These are business estimates so ROAS is not stuck at $1 page views.
 *
 * Primary (optimize / ROAS): party booked, contact lead, phone lead
 * Secondary (observe): booking clicks, tickets, membership, gift card
 */
export const conversionValues = {
  /** Confirmed party booking (thank-you?booked=1). Between Fun ($399) and Active ($499). */
  partyPurchase: 499,

  /** Website contact form submit or party inquiry. */
  contactLead: 75,

  /** Phone tap / click-to-call from the site. */
  phoneLead: 60,

  /** Email / Instagram tap (weaker than phone). */
  softContact: 25,

  /** Click through to Ovatu party booking. */
  partyBookingClick: 90,

  /** Click through to drop-in tickets / timetable. */
  ticketClick: 20,

  /** Membership / pass click. */
  membershipClick: 45,

  /** Gift card click. */
  giftCardClick: 40,
} as const;

export type ConversionValueKey = keyof typeof conversionValues;
