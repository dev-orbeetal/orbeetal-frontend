"use client";

import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { useGetPublishedHomepageQuery } from "@/redux/features/cms/homepageApi";
import SectionShell from "@/components/layouts/SectionShell";
import { useInView } from "@/hooks/useInView";
import { resolveMethodSteps } from "./methodSteps";

// A rising deck of overlapping step cards. Collapsed cards show a narrow strip with
// the step name set vertically; the active card (hovered, focused or tapped) comes to
// the front and opens to show its details. Cards tuck under their neighbours toward
// the active card, so the deck reads as a fanned stack.
export default function WhatWeDo({ surface = "bg-cream" }) {
  const { data, isLoading, isError, refetch } = useGetPublishedHomepageQuery();
  const methodology = data?.methodology;
  const steps = resolveMethodSteps(methodology?.steps);
  const baseId = useId();

  const [observe, live] = useInView({ threshold: 0.25, once: true });
  const [active, setActive] = useState(0);
  const count = steps.length;
  const current = Math.min(active, Math.max(0, count - 1));

  return (
    <section className={`section method-section ${surface}`}>
      <SectionShell>
        <div ref={observe} className={`deck${live ? " is-live" : ""}`} style={{ "--steps": count || 6 }}>
          <div className="deck-head">
            <span className="eyebrow">{methodology?.eyebrow || "How We Work"}</span>
            <h2 className="section-title mt-4">
              {methodology?.title || "Our IT"}{" "}
              <span className="text-gradient">{methodology?.highlight || "Methodology"}</span>
            </h2>
            <p className="deck-subtitle">
              {methodology?.subtitle ||
                "A proven, transparent process that takes your idea from concept to a polished, scalable product — on time and on budget."}
            </p>
          </div>

          {isLoading && (
            <p className="deck-status flex items-center gap-2 text-sm font-semibold text-ink-500">
              <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden />
              Loading…
            </p>
          )}

          {isError && (
            <div className="deck-status card max-w-lg p-8 text-center">
              <p className="font-semibold text-ink-900">Could not load this section.</p>
              <button type="button" className="btn btn-ghost btn-sm mt-4" onClick={() => refetch()}>
                Retry
              </button>
            </div>
          )}

          {count > 0 && (
            <ol className="deck-cards">
              {steps.map((step, index) => {
                const Icon = step.Icon;
                const isActive = index === current;
                const side = isActive ? "active" : index < current ? "before" : "after";
                const panelId = `${baseId}-step-${index}`;
                const num = String(index + 1).padStart(2, "0");
                return (
                  <li
                    key={`${step.title}-${index}`}
                    className={`deck-slot is-${side}`}
                    style={{ "--i": index, zIndex: count - Math.abs(index - current) }}
                    onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
                  >
                    <span className="deck-card" aria-hidden />

                    <button
                      type="button"
                      className="deck-strip"
                      aria-expanded={isActive}
                      aria-controls={panelId}
                      onFocus={() => setActive(index)}
                      onClick={() => setActive(index)}
                    >
                      <span className="deck-num">{num}</span>
                      <span className="deck-strip-icon" aria-hidden>
                        <Icon size={16} strokeWidth={2.1} />
                      </span>
                      <span className="deck-label">{step.title}</span>
                    </button>

                    <div id={panelId} className="deck-panel">
                      <span className="deck-icon" aria-hidden>
                        <Icon size={20} strokeWidth={2.1} />
                      </span>
                      <h3 className="deck-title">{step.title}</h3>
                      {step.points?.length ? (
                        <ul className="deck-details">
                          {step.points.map((point, pointIndex) => (
                            <li key={point} style={{ "--p": pointIndex }}>
                              {point}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </SectionShell>
    </section>
  );
}
