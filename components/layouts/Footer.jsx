"use client";

import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { FacebookIcon, LinkedInIcon, WhatsAppIcon } from "@/components/brand/BrandIcons";
import BasisBadge from "./BasisBadge";
import BrandLogo from "@/components/brand/BrandLogo";
import { FOOTER_NAV, LEGAL_NAV, SITE } from "@/lib/site";
import { useSiteBrand } from "@/hooks/useSiteBrand";
import SectionShell from "@/components/layouts/SectionShell";

const socialLinks = [
  { icon: <LinkedInIcon size={20} />, href: SITE.linkedin, label: "Orbeetal on LinkedIn" },
  { icon: <FacebookIcon size={20} />, href: SITE.facebook, label: "Orbeetal on Facebook" },
];

export default function Footer() {
  const { email, phone, phoneTel, whatsapp } = useSiteBrand();

  return (
    <footer className="charcoal-surface relative overflow-hidden border-t border-line text-ink-500">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" />

      <SectionShell className="relative z-10 pt-16 md:pt-20">
        <div className="grid grid-cols-1 items-start gap-10 py-10 500:grid-cols-2 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.05fr)]">
          <div className="text-left">
            <BrandLogo size={44} className="mb-6" />
            <p className="text-base leading-relaxed text-ink-500">
              Bold, forward-thinking digital transformation. We engineer precision
              software and design immersive experiences that elevate businesses
              above the competition.
            </p>

            <div className="mt-6 flex flex-nowrap items-center gap-3">
              {socialLinks.map(({ icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-ink-700 ring-1 ring-white/15 transition-all duration-300 hover:bg-accent hover:text-on-cta hover:ring-accent hover:shadow-[var(--glow-accent)]"
                >
                  {icon}
                </Link>
              ))}
              <BasisBadge compact />
            </div>
          </div>

          <div className="text-left">
            <h5 className="mb-5 text-lg font-bold text-white">Navigation</h5>
            <ul className="space-y-3">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-left">
            <h5 className="mb-5 text-lg font-bold text-white">Legal</h5>
            <ul className="space-y-3">
              {LEGAL_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/faq" className="transition hover:text-accent">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          <div className="text-left">
            <h5 className="mb-5 text-lg font-bold text-white">Contact</h5>
            <ul className="space-y-3">
              <li className="flex items-center gap-2.5">
                <Phone size={18} className="text-accent" aria-hidden />
                <a href={`tel:${phoneTel}`} className="transition hover:text-accent">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <WhatsAppIcon size={18} className="text-accent" />
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-accent"
                >
                  WhatsApp
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={18} className="text-accent" aria-hidden />
                <a href={`mailto:${email}`} className="transition hover:text-accent">
                  {email}
                </a>
              </li>
            </ul>
            <Link href="/contact" className="btn btn-primary btn-sm mt-6">
              Start a Project
              <ArrowUpRight size={16} className="btn-icon" aria-hidden />
            </Link>
          </div>
        </div>

      </SectionShell>

      <div className="relative z-10 border-t border-line">
        <SectionShell className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-6 text-center text-sm text-ink-500">
          <span>© {new Date().getFullYear()} Orbeetal. All rights reserved.</span>
          <span className="font-tech inline-flex items-center gap-2 text-xs uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            All systems nominal
          </span>
        </SectionShell>
      </div>
    </footer>
  );
}
