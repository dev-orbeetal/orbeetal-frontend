"use client";

import { Mail } from "lucide-react";
import { FacebookIcon, LinkedInIcon, WhatsAppIcon } from "@/components/brand/BrandIcons";
import { SITE } from "@/lib/site";
import { useSiteBrand } from "@/hooks/useSiteBrand";
import { CardWatermark } from "@/components/illustrations";

export default function ContactChannels() {
  const { email, phone, whatsapp } = useSiteBrand();
  const channels = [
    {
      label: "Email",
      value: email,
      href: `mailto:${email}`,
      icon: Mail,
    },
    {
      label: "WhatsApp",
      value: phone,
      href: whatsapp,
      icon: WhatsAppIcon,
    },
    {
      label: "Facebook",
      value: "facebook.com/Orbeetal",
      href: SITE.facebook,
      icon: FacebookIcon,
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/company/orbeetal",
      href: SITE.linkedin,
      icon: LinkedInIcon,
    },
  ];

  return (
    <ul className="mt-8 grid gap-3 sm:grid-cols-2">
      {channels.map(({ label, value, href, icon: Icon }) => (
        <li key={label}>
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noreferrer" : undefined}
            className="card flex items-center gap-3 p-4 transition hover:border-cyan/45"
          >
            <CardWatermark topic={label} tone="navy" size="sm" />
            <span className="icon-well">
              <Icon size={18} />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-ink">
                {label}
              </span>
              <span className="mt-0.5 block truncate text-sm font-semibold text-ink-900">
                {value}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
