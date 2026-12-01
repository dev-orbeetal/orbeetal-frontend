"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import SectionHeading from "@/components/ui/SectionHeading";
import { useGetPublishedHomepageQuery } from "@/redux/features/cms/homepageApi";
import SectionShell from "@/components/layouts/SectionShell";

const SCENE_ORDER = ["hub", "team", "process", "support", "growth"];
const HOLD_MS = 4200;

function sceneFor(title, index) {
  const text = String(title || "").toLowerCase();
  if (/team|expert|people|dedicated/.test(text)) return "team";
  if (/support|24|care|reliab/.test(text)) return "support";
  if (/growth|market|strategy/.test(text)) return "growth";
  if (/end|process|service|lifecycle/.test(text)) return "process";
  if (/innovat|solution|future|tech/.test(text)) return "hub";
  return SCENE_ORDER[index % SCENE_ORDER.length];
}

function Scene({ kind }) {
  if (kind === "team") {
    return (
      <div className="why-scene why-scene--team" aria-hidden>
        <span />
        <span />
        <span />
      </div>
    );
  }
  if (kind === "process") {
    return (
      <ol className="why-scene why-scene--process" aria-hidden>
        {["Discover", "Plan", "Build", "Launch"].map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    );
  }
  if (kind === "support") {
    return (
      <div className="why-scene why-scene--support" aria-hidden>
        <p>We are here.</p>
        <p>Day and night.</p>
      </div>
    );
  }
  if (kind === "growth") {
    return (
      <div className="why-scene why-scene--growth" aria-hidden>
        {Array.from({ length: 7 }, (_, index) => (
          <span key={index} style={{ "--bar": index }} />
        ))}
      </div>
    );
  }
  return (
    <div className="why-scene why-scene--hub" aria-hidden>
      <span className="why-hub-core" />
      <span className="why-hub-node why-hub-node--a" />
      <span className="why-hub-node why-hub-node--b" />
      <span className="why-hub-node why-hub-node--c" />
      <span className="why-hub-node why-hub-node--d" />
    </div>
  );
}

function ReasonCard({ item, index, active, onSelect }) {
  const icon = item.icon || "";
  return (
    <li>
      <button
        type="button"
        className={`why-panel${active ? " is-active" : ""}`}
        aria-pressed={active}
        onClick={() => onSelect(index)}
        onFocus={() => onSelect(index)}
      >
        <span className="why-scene-frame">
          <Scene kind={sceneFor(item.title, index)} />
          {icon ? (
            <Image
              src={icon}
              alt=""
              width={36}
              height={36}
              unoptimized={icon.split("?")[0].toLowerCase().endsWith(".svg")}
              className="why-panel-icon"
            />
          ) : null}
        </span>
        <span className="why-panel-copy">
          <span className="why-name">{item.title}</span>
          {item.description ? <span className="why-detail">{item.description}</span> : null}
        </span>
      </button>
    </li>
  );
}

export default function WhyChooseUs({ surface = "bg-sage" }) {
  const { data, isLoading, isError, refetch } = useGetPublishedHomepageQuery();
  const why = data?.why;
  const items = why?.items || [];
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused || items.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % items.length);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [reduce, paused, items.length]);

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

        {items.length > 0 && (
          <ul
            className="why-board section-stack"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {items.map((item, index) => (
              <ReasonCard
                key={item.title || index}
                item={item}
                index={index}
                active={index === active}
                onSelect={setActive}
              />
            ))}
          </ul>
        )}
      </SectionShell>
    </section>
  );
}
