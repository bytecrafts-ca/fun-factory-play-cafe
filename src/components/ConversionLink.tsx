"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { trackGoogleAdsContactConversion, type ContactKind } from "@/lib/google-ads";

type ConversionLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  /** Use for Instagram / other http(s) links that open in a new tab */
  external?: boolean;
  target?: string;
  rel?: string;
  title?: string;
  "aria-label"?: string;
  /** Override auto-detected contact kind */
  contactKind?: ContactKind;
};

function detectContactKind(href: string): ContactKind {
  if (href.startsWith("tel:")) return "phone";
  if (href.startsWith("mailto:")) return "email";
  return "social";
}

/**
 * Link that reports the Google Ads Contact conversion on click.
 * Does NOT hijack navigation — tel:/mailto:/Instagram must work normally.
 */
export function ConversionLink({
  href,
  children,
  className,
  external,
  target,
  rel,
  title,
  "aria-label": ariaLabel,
  contactKind,
}: ConversionLinkProps) {
  const isInternal = href.startsWith("/") && !href.startsWith("//");
  const kind = contactKind ?? detectContactKind(href);

  function handleClick() {
    trackGoogleAdsContactConversion(kind);
  }

  if (isInternal && !external) {
    return (
      <Link
        href={href}
        className={className}
        onClick={handleClick}
        title={title}
        aria-label={ariaLabel}
      >
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={className}
      onClick={handleClick}
      target={target}
      rel={rel}
      title={title}
      aria-label={ariaLabel}
    >
      {children}
    </a>
  );
}
