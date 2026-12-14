"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { trackGoogleAdsContactConversion } from "@/lib/google-ads";
import { getPartyTimeSlots, partyRoomInfo, siteConfig } from "@/lib/site";
import { getUtm } from "@/lib/utm";

const fieldLabels: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  subject: "Subject",
  "party-date": "Preferred date",
  "time-slot": "Preferred time slot",
  message: "Message",
  utm_source: "Campaign source",
  utm_medium: "Campaign medium",
  utm_campaign: "Campaign name",
  utm_content: "Campaign content",
  utm_term: "Campaign term",
};

function buildMailtoHref(subject: string, data: FormData) {
  const body = Object.entries(fieldLabels)
    .map(([name, label]) => [label, data.get(name)] as const)
    .filter(([, value]) => typeof value === "string" && value.trim() !== "")
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
  return `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [mailtoHref, setMailtoHref] = useState("");
  const [subject, setSubject] = useState("General Inquiry");

  const isPartyInquiry = subject === "Party Booking Question";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");

    const data = new FormData(e.currentTarget);
    const campaign = getUtm();
    for (const [key, value] of Object.entries(campaign)) {
      if (value && !data.get(key)) data.append(key, value);
    }
    const emailSubject = `Website message: ${data.get("subject")}`;
    data.append("_subject", emailSubject);
    data.append("_replyto", data.get("email") as string);
    data.append("_template", "table");
    data.append("_captcha", "false");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(siteConfig.formSubmitUrl, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success === false || result?.success === "false") {
        throw new Error(result?.message ?? "Submission failed");
      }
      trackGoogleAdsContactConversion("form");
      setStatus("sent");
    } catch {
      setMailtoHref(buildMailtoHref(emailSubject, data));
      setStatus("error");
    } finally {
      clearTimeout(timeout);
    }
  }

  const submitted = status === "sent";

  if (submitted) {
    return (
      <div className="card border-l-4 border-l-mint bg-mint/15 p-8 text-center">
        <h3 className="text-xl font-bold text-charcoal">Message sent</h3>
        <p className="mt-2 text-muted">
          Thanks for reaching out. We&apos;ll get back to you shortly.
        </p>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-[var(--radius-btn)] border border-peach/60 bg-white px-4 py-3 text-charcoal transition focus:border-sky focus:outline-none focus:ring-2 focus:ring-sky/30";

  const labelClass = "block text-sm font-semibold text-charcoal";

  return (
    <form onSubmit={handleSubmit} className="card border-l-4 border-l-sky space-y-5 p-6 sm:p-8">
      <input type="text" name="_honey" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name <span className="text-muted">*</span>
          </label>
          <input id="name" name="name" type="text" required className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email <span className="text-muted">*</span>
          </label>
          <input id="email" name="email" type="email" required className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="phone" className={labelClass}>
          Phone <span className="text-muted">*</span>
        </label>
        <input id="phone" name="phone" type="tel" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="subject" className={labelClass}>
          Subject <span className="text-muted">*</span>
        </label>
        <select
          id="subject"
          name="subject"
          required
          className={inputClass}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        >
          <option>General Inquiry</option>
          <option>Party Booking Question</option>
          <option>Drop-In Play</option>
          <option>Café Menu</option>
          <option>Other</option>
        </select>
      </div>
      {isPartyInquiry && (
        <div className="space-y-4 rounded-lg border border-lavender/40 bg-lavender/10 p-4 text-sm text-muted">
          <p>{partyRoomInfo.smallRoom}</p>
          <p>{partyRoomInfo.largeRoom}</p>
        </div>
      )}
      {isPartyInquiry && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="party-date" className={labelClass}>
              Preferred date <span className="text-muted">*</span>
            </label>
            <input
              id="party-date"
              name="party-date"
              type="date"
              required
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="time-slot" className={labelClass}>
              Preferred time slot <span className="text-muted">*</span>
            </label>
            <select id="time-slot" name="time-slot" required className={inputClass}>
              <option value="">Select a time slot</option>
              <optgroup label="Fun / Active Fun (Small Party Room)">
                {getPartyTimeSlots().smallRoom.map((slot) => (
                  <option key={`small-${slot}`} value={`Small Party Room: ${slot}`}>
                    {slot}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Supreme / Extreme Fun (Large Party Room)">
                {getPartyTimeSlots().largeRoom.map((slot) => (
                  <option key={`large-${slot}`} value={`Large Party Room: ${slot}`}>
                    {slot}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>
      )}
      <div>
        <label htmlFor="message" className={labelClass}>
          Message <span className="text-muted">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          className={`${inputClass} resize-none`}
        />
      </div>
      {status === "error" && (
        <div role="alert" className="rounded-lg border border-bubblegum bg-bubblegum/15 p-4 text-sm text-charcoal">
          <p>
            Our form is having trouble right now. Tap below to send the same message by email.
            Everything you entered is already filled in.
          </p>
          <Button href={mailtoHref} variant="dark" size="md" className="mt-3 w-full sm:w-auto">
            Email This Message
          </Button>
          <p className="mt-3">
            Or call{" "}
            <a href={siteConfig.phoneHref} className="font-semibold underline">
              {siteConfig.phone}
            </a>
            .
          </p>
        </div>
      )}
      <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
        {status === "loading" ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}
