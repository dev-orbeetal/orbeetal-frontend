"use client";

import Image from "next/image";
import { Loader2 } from "lucide-react";
import BrandLogo from "@/components/brand/BrandLogo";
import SectionHeading from "@/components/ui/SectionHeading";
import { useGetPublishedHomepageQuery } from "@/redux/features/cms/homepageApi";
import SectionShell from "@/components/layouts/SectionShell";

// Five reasons fill the mosaic. A sixth or more wraps in an even grid.
const SLOTS = [
  { area: "h1", shape: "wide" },
  { area: "v1", shape: "tall" },
  { area: "h2", shape: "wide" },
  { area: "v2", shape: "tall" },
  { area: "h3", shape: "wide" },
];

function ReasonMark({ item }) {
  const icon = item.icon || "";
  return (
    <span className="why-mark">
      {icon ? (
        <Image
          src={icon}
          alt=""
          width={72}
          height={72}
          unoptimized={icon.split("?")[0].toLowerCase().endsWith(".svg")}
          className="why-mark-img"
        />
      ) : (
        <span className="why-mark-fallback" aria-hidden>
          {(item.title || "?").slice(0, 1)}
        </span>
      )}
    </span>
  );
}

function ReasonCard({ item, slot }) {
  return (
    <li className={`why-slot why-slot--${slot.area}`}>
      <article className={`why-card why-card--${slot.shape}`}>
        <ReasonMark item={item} />
        <div className="why-copy">
          <h3 className="why-name">{item.title}</h3>
          <span className="why-rule" aria-hidden />
          {item.description ? <p className="why-detail">{item.description}</p> : null}
        </div>
      </article>
    </li>
  );
}

function MarkTile() {
  return (
    <li className="why-slot why-slot--logo" aria-hidden>
      <div className="why-logo">
        <span className="why-logo-frame">
          <BrandLogo size={34} className="why-logo-img" alt="" />
        </span>
        <span className="why-logo-title">
          Why
          <br />
          Orbeetal
        </span>
        <span className="why-logo-foot">Strategy · Engineering · Growth</span>
      </div>
    </li>
  );
}

export default function WhyChooseUs({ surface = "bg-sage" }) {
  const { data, isLoading, isError, refetch } = useGetPublishedHomepageQuery();
  const why = data?.why;
  const items = why?.items || [];
  const mosaic = items.length >= SLOTS.length;
  const featured = mosaic ? items.slice(0, SLOTS.length) : items;
  const extra = mosaic ? items.slice(SLOTS.length) : [];

  return (
    <section className={`section ${surface}`}>
      <SectionShell>
        <SectionHeading
          className="why-heading"
          eyebrow={why?.eyebrow || "Why Choose Us"}
          title={
            <>
              {why?.title || "We Are Here to Grow Your"}{" "}
              <span className="text-gradient">
                {why?.highlight || "Business Exponentially"}
              </span>
            </>
          }
        />

        {isLoading && (
          <p className="section-stack flex items-center justify-center gap-2 text-sm font-semibold text-ink-500">
            <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden />
            Loading…
          </p>
        )}

        {isError && (
          <div className="card section-stack mx-auto max-w-lg p-8 text-center">
            <p className="font-semibold text-ink-900">Could not load this section.</p>
            <button type="button" className="btn btn-ghost btn-sm mt-4" onClick={() => refetch()}>
              Retry
            </button>
          </div>
        )}

        {why && items.length === 0 && !isLoading && (
          <p className="section-stack text-center text-sm font-semibold text-ink-500">
            Reasons to choose Orbeetal will appear here once they are published.
          </p>
        )}

        {featured.length > 0 && (
          <ul className={`why-grid section-stack ${mosaic ? "why-grid--mosaic" : "why-grid--simple"}`}>
            {featured.map((item, index) => (
              <ReasonCard
                key={item.title || index}
                item={item}
                slot={mosaic ? SLOTS[index] : { area: "auto", shape: "wide" }}
              />
            ))}
            {mosaic && <MarkTile />}
          </ul>
        )}

        {extra.length > 0 && (
          <ul className="why-grid why-grid--simple mt-4">
            {extra.map((item, index) => (
              <ReasonCard
                key={item.title || index}
                item={item}
                slot={{ area: "auto", shape: "wide" }}
              />
            ))}
          </ul>
        )}
      </SectionShell>
    </section>
  );
}
