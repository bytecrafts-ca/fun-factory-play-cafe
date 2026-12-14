import { conversionValues } from "@/lib/conversion-values";

export const googleAdsId =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "AW-18425793193";

/** Purchase conversion label — fire only on a confirmed booking/thank-you page */
export const googleAdsPurchaseConversion =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_CONVERSION ??
  "AW-18425793193/PAR9CJmT3uwcEKmVjdJE";

/** Contact conversion — phone / email / form (default Contact action in Ads) */
export const googleAdsContactConversion =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONTACT_CONVERSION ??
  "AW-18425793193/u82bCN3-zu0cEKmVjdJE";

/**
 * Booking-click conversions. Set in Vercel after creating the actions in Ads.
 * Empty string = GA4 event only (no Ads conversion).
 */
export const googleAdsPartyClickConversion =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_PARTY_CLICK_CONVERSION ?? "";
export const googleAdsTicketClickConversion =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_TICKET_CLICK_CONVERSION ?? "";
export const googleAdsMembershipClickConversion =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_MEMBERSHIP_CLICK_CONVERSION ?? "";
export const googleAdsGiftCardClickConversion =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_GIFT_CARD_CLICK_CONVERSION ?? "";

export const ga4Id = process.env.NEXT_PUBLIC_GA4_ID ?? "";
export const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID ?? "";

export type BookingClickType = "party" | "tickets" | "membership" | "giftCard";
export type ContactKind = "form" | "phone" | "email" | "social";

const bookingClickEvents: Record<BookingClickType, string> = {
  party: "party_booking_click",
  tickets: "ticket_purchase_click",
  membership: "membership_click",
  giftCard: "gift_card_click",
};

const bookingClickValues: Record<BookingClickType, number> = {
  party: conversionValues.partyBookingClick,
  tickets: conversionValues.ticketClick,
  membership: conversionValues.membershipClick,
  giftCard: conversionValues.giftCardClick,
};

const bookingClickSendTo: Record<BookingClickType, string> = {
  party: googleAdsPartyClickConversion,
  tickets: googleAdsTicketClickConversion,
  membership: googleAdsMembershipClickConversion,
  giftCard: googleAdsGiftCardClickConversion,
};

function contactValue(kind: ContactKind): number {
  if (kind === "form") return conversionValues.contactLead;
  if (kind === "phone") return conversionValues.phoneLead;
  return conversionValues.softContact;
}

export function getBookingClickType(href: string): BookingClickType | null {
  if (/squareup\.com\/gift\b/i.test(href)) return "giftCard";
  if (/\.book\.app\/pass\b/i.test(href)) return "membership";
  if (/\.book\.app\b|ovatu\.com/i.test(href)) return "party";
  if (/squareup\.com\/(appointments|classes)|square\.site/i.test(href)) return "tickets";
  return null;
}

function fireAdsConversion(sendTo: string, value: number, extra?: Record<string, string>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function" || !sendTo) return;
  window.gtag("event", "conversion", {
    send_to: sendTo,
    value,
    currency: "CAD",
    ...extra,
  });
}

/** Fire-and-forget. Never blocks navigation. */
export function trackBookingClick(
  type: BookingClickType,
  href: string,
  location: string,
  campaign?: Record<string, string>,
) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;

  const value = bookingClickValues[type];

  window.gtag("event", bookingClickEvents[type], {
    link_url: href,
    page_path: location,
    value,
    currency: "CAD",
    ...(campaign?.utm_source ? { utm_source: campaign.utm_source } : {}),
    ...(campaign?.utm_medium ? { utm_medium: campaign.utm_medium } : {}),
    ...(campaign?.utm_campaign ? { utm_campaign: campaign.utm_campaign } : {}),
    ...(campaign?.utm_content ? { utm_content: campaign.utm_content } : {}),
    ...(campaign?.utm_term ? { utm_term: campaign.utm_term } : {}),
  });

  fireAdsConversion(bookingClickSendTo[type], value);
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    gtag_report_conversion?: (url?: string) => boolean;
  }
}

/** Call only after a confirmed purchase/booking (e.g. Ovatu thank-you page). */
export function trackGoogleAdsPurchaseConversion(options?: {
  value?: number;
  currency?: string;
  transactionId?: string;
}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;

  const value = options?.value ?? conversionValues.partyPurchase;
  window.gtag("event", "conversion", {
    send_to: googleAdsPurchaseConversion,
    value,
    currency: options?.currency ?? "CAD",
    transaction_id: options?.transactionId ?? "",
  });
  window.gtag("event", "purchase", {
    value,
    currency: options?.currency ?? "CAD",
    transaction_id: options?.transactionId ?? "",
  });
}

/**
 * Google Ads Contact conversion (fire-and-forget).
 * Does not navigate — let the browser handle tel:/mailto:/target=_blank.
 */
export function trackGoogleAdsContactConversion(kind: ContactKind = "form"): void {
  if (typeof window === "undefined") return;

  const value = contactValue(kind);
  if (typeof window.gtag === "function") {
    window.gtag("event", "generate_lead", {
      value,
      currency: "CAD",
      lead_type: kind,
    });
  }
  fireAdsConversion(googleAdsContactConversion, value);
}
