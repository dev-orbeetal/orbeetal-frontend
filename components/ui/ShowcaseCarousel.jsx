"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useShowcaseCarousel, wrapIndex } from "@/hooks/useShowcaseCarousel";

function depthClass(distance) {
  if (distance < 0.5) return "is-center";
  if (distance < 1.5) return "is-adjacent";
  return "is-far";
}

function readGap(root) {
  const raw = getComputedStyle(root).getPropertyValue("--showcase-gap").trim();
  if (raw.endsWith("rem")) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return parseFloat(raw) * rem;
  }
  return parseFloat(raw) || 16;
}

function ShowcaseSlide({
  logical,
  item,
  progress,
  step,
  count,
  reduce,
  renderItem,
  onSelect,
}) {
  const stepRef = useRef(step);
  stepRef.current = step;
  const x = useTransform(progress, (value) => (logical - value) * stepRef.current);
  const scale = useTransform(progress, (value) => {
    const abs = Math.abs(logical - value);
    if (abs <= 1) return 1 - abs * 0.06;
    return 0.94 - Math.min(abs - 1, 1) * 0.06;
  });
  const opacity = useTransform(progress, (value) => {
    const abs = Math.abs(logical - value);
    if (abs <= 1) return 1 - abs * 0.18;
    return 0.82 - Math.min(abs - 1, 1) * 0.1;
  });
  const zIndex = useTransform(progress, (value) => 10 - Math.abs(logical - value));
  const [band, setBand] = useState(() => depthClass(Math.abs(logical - progress.get())));
  const isCenter = band === "is-center";

  useEffect(() => {
    const sync = (value) => {
      const next = depthClass(Math.abs(logical - value));
      setBand((current) => (current === next ? current : next));
    };
    sync(progress.get());
    return progress.on("change", sync);
  }, [logical, progress]);

  return (
    <motion.div
      className={`showcase-carousel-slide ${band}`}
      style={{ x, scaleX: scale, scaleY: scale, opacity, zIndex }}
      aria-hidden={!isCenter}
    >
      <motion.div
        className="h-auto"
        whileHover={isCenter && !reduce ? { y: -5 } : undefined}
        transition={{ duration: 0.28 }}
        onClick={
          !isCenter && count > 1
            ? (event) => {
                if (event.target.closest("a, button")) return;
                onSelect(logical);
              }
            : undefined
        }
      >
        {renderItem(item, { active: isCenter })}
      </motion.div>
    </motion.div>
  );
}

export default function ShowcaseCarousel({
  items = [],
  getKey,
  renderItem,
  label = "carousel",
  size = "default",
  className = "",
}) {
  const reduce = useReducedMotion();
  const count = items.length;
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767.98px)");
    const sync = () => setIsPhone(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  // Full-width cards on phones step one at a time; logo rows keep drifting.
  const stepped = isPhone && size !== "compact";
  const {
    rootRef,
    progress,
    base,
    active,
    next,
    prev,
    goBy,
    goTo,
    onPointerEnter,
    onPointerLeave,
  } = useShowcaseCarousel({ count, reduceMotion: reduce, stepped });
  const [step, setStep] = useState(360);
  const [trackHeight, setTrackHeight] = useState(0);
  const [reach, setReach] = useState(2);
  const swipeRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => {
      const slides = [...root.querySelectorAll(".showcase-carousel-slide")];
      if (!slides.length) return;
      const viewportEl = root.querySelector(".showcase-carousel-viewport");
      // Phones show one full-width card at a time; compact rows (logos) keep their size.
      if (viewportEl && window.innerWidth < 768 && size !== "compact") {
        root.style.setProperty("--showcase-card", `${viewportEl.clientWidth}px`);
      } else {
        root.style.removeProperty("--showcase-card");
      }
      const cardWidth = slides[0].offsetWidth;
      const stepWidth = cardWidth + readGap(root);
      setStep(stepWidth);
      const viewport = root.querySelector(".showcase-carousel-viewport");
      if (viewport && stepWidth > 0) {
        const half = viewport.clientWidth / 2;
        const needed = Math.ceil((half - cardWidth * 0.44) / stepWidth + 1);
        const nextReach = Math.min(12, Math.max(2, needed));
        setReach((current) => (current === nextReach ? current : nextReach));
      }
      const styles = viewport ? getComputedStyle(viewport) : null;
      const pad = styles
        ? parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom)
        : 0;
      const cards = slides
        .map((slide) => slide.querySelector(".showcase-carousel-card"))
        .filter(Boolean);
      const contentHeight = Math.max(
        0,
        ...cards.map((card) => card.offsetHeight),
        ...slides.map((slide) => slide.offsetHeight)
      );
      if (!contentHeight) return;
      root.style.setProperty("--showcase-card-height", `${Math.round(contentHeight)}px`);
      const nextHeight = Math.round(contentHeight + pad);
      setTrackHeight((current) => (Math.abs(current - nextHeight) < 2 ? current : nextHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    const viewport = root.querySelector(".showcase-carousel-viewport");
    if (viewport) observer.observe(viewport);
    root.querySelectorAll(".showcase-carousel-slide").forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [count, rootRef, size, base, reach]);

  const slots = useMemo(() => {
    if (!count) return [];
    const max = count < 2 ? 0 : reach;
    const offsets = [];
    for (let offset = -max; offset <= max; offset += 1) offsets.push(offset);
    return offsets.map((offset) => {
      const logical = base + offset;
      const item = items[wrapIndex(logical, count)];
      return { offset, logical, item, key: `${getKey(item)}-${logical}` };
    });
  }, [base, count, getKey, items, reach]);

  if (!count) return null;

  return (
    <div
      ref={rootRef}
      className={`showcase-carousel showcase-carousel--${size}${count < 2 ? " showcase-carousel--solo" : ""} ${className}`.trim()}
      onFocusCapture={(event) => {
        if (event.target.closest(".showcase-carousel-slide")) onPointerEnter();
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onPointerLeave();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          next(true);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          prev(true);
        }
      }}
      tabIndex={count > 1 ? 0 : undefined}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      {count > 1 && (
        <button
          type="button"
          className="showcase-carousel-arrow showcase-carousel-arrow--prev"
          aria-label={`Previous ${label}`}
          onClick={() => prev(true)}
        >
          <ChevronLeft size={22} />
        </button>
      )}

      <div
        className="showcase-carousel-viewport"
        style={trackHeight ? { minHeight: trackHeight } : undefined}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={(event) => {
          if (count < 2 || event.pointerType === "mouse") return;
          swipeRef.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const start = swipeRef.current;
          swipeRef.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
          if (dx < 0) next(true);
          else prev(true);
        }}
        onPointerCancel={() => {
          swipeRef.current = null;
        }}
      >
        {slots.map(({ logical, item, key }) => (
          <ShowcaseSlide
            key={key}
            logical={logical}
            item={item}
            progress={progress}
            step={step}
            count={count}
            reduce={reduce}
            renderItem={renderItem}
            onSelect={(logical) => {
              const delta = logical - Math.round(progress.get());
              if (delta) goBy(delta, true);
            }}
          />
        ))}
      </div>

      {count > 1 && (
        <button
          type="button"
          className="showcase-carousel-arrow showcase-carousel-arrow--next"
          aria-label={`Next ${label}`}
          onClick={() => next(true)}
        >
          <ChevronRight size={22} />
        </button>
      )}

      {count > 1 && (
        <div className="showcase-carousel-progress" role="tablist" aria-label={`${label} slides`}>
          {items.map((item, itemIndex) => {
            const selected = itemIndex === active;
            return (
              <button
                key={getKey(item)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Go to ${label} ${itemIndex + 1}`}
                className={`showcase-carousel-mark${selected ? " is-active" : ""}`}
                onClick={() => goTo(itemIndex, true)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
