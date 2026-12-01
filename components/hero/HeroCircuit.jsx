"use client";

import { useEffect, useRef } from "react";
import { isLiteMotion } from "@/lib/motionTier";

const random = (min, max) => min + Math.random() * (max - min);

const WAVE = { amplitude: 55, frequency: 1.1, speed: 0.45, spacing: 0.19 };

// Brand palette (app/styles/tokens.css): --cyan #22d3ee, --cyan-ink #67e8f9.
// Canvas can't read CSS variables, so the RGB triplets are mirrored here.
const CYAN = (alpha) => `rgba(34, 211, 238, ${alpha})`;
const PULSE = ["rgba(103, 232, 249, 0.55)", "rgba(34, 211, 238, 0)"];

// Rendering budget. Phones and low-end devices draw at 30 fps and lower pixel
// density; the motion is slow, so the difference is invisible but halves the work.
// The lines are faint, so a retina buffer and a point every 4px only add paint.
const FULL = { fps: 60, maxDensity: 1.25 };
const LITE = { fps: 30, maxDensity: 1 };

function renderBudget() {
  const coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  return coarse || isLiteMotion() ? LITE : FULL;
}

/** Soft radial glow drawn once, then stamped with drawImage each frame. */
function makeGlowSprite(radius, inner, outer, density) {
  const size = Math.ceil(radius * 2 * density);
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const context = sprite.getContext("2d");
  const half = size / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return sprite;
}

function buildWaves() {
  const count = 8;
  const mid = (count - 1) / 2;
  return Array.from({ length: count }, (_, index) => ({
    offset: (index - mid) * 3.2,
    amplitude: WAVE.amplitude,
    frequency: WAVE.frequency,
    phase: index * WAVE.spacing,
    speed: WAVE.speed,
    opacity: 0.06 + (index / (count - 1)) * 0.05,
  }));
}

function buildPaths(width, height) {
  const next = [];
  for (const side of [0, 1]) {
    for (let x = 5; x < width; x += random(18, 30)) {
      const sign = side === 0 ? 1 : -1;
      const y = side === 0 ? 0 : height;
      const depth = random(height * 0.15, height * 0.2);
      const bend = random(8, 19);
      const dx = (Math.random() < 0.5 ? -1 : 1) * bend;
      const reach = depth * random(0.18, 0.55);
      const points = [
        [x, y],
        [x, y + sign * reach],
        [x + dx, y + sign * (reach + bend)],
        [x + dx, y + sign * depth],
      ];
      const segments = points.slice(1).map((point, index) =>
        Math.hypot(point[0] - points[index][0], point[1] - points[index][1])
      );
      next.push({
        points,
        segments,
        length: segments.reduce((sum, segment) => sum + segment, 0),
        speed: random(4, 11),
        phase: Math.random(),
        opacity: random(0.12, 0.18),
      });
    }
  }
  return next;
}

function pointAt(path, distance) {
  let remaining = distance;
  for (let index = 0; index < path.segments.length; index += 1) {
    if (remaining <= path.segments[index]) {
      const amount = remaining / path.segments[index];
      const start = path.points[index];
      const end = path.points[index + 1];
      return [start[0] + (end[0] - start[0]) * amount, start[1] + (end[1] - start[1]) * amount];
    }
    remaining -= path.segments[index];
  }
  return path.points[path.points.length - 1];
}

export default function HeroCircuit({ paused = false, reduce = false }) {
  const canvasRef = useRef(null);
  const pausedRef = useRef(paused);
  const reduceRef = useRef(reduce);
  pausedRef.current = paused;
  reduceRef.current = reduce;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext("2d");
    if (!context) return undefined;

    const budget = renderBudget();
    const frameInterval = 1000 / budget.fps;
    const waves = buildWaves();
    // Traces and their end nodes never move, so they live on a cached layer that
    // is redrawn only on resize. Each frame stamps it, then adds pulses and waves.
    const staticLayer = document.createElement("canvas");
    const staticContext = staticLayer.getContext("2d");
    let pulseSprite = null;
    let width = 0;
    let height = 0;
    let density = 1;
    let paths = [];
    let frame = 0;
    let lastDraw = -Infinity;
    let running = true;

    const drawStaticLayer = () => {
      staticLayer.width = canvas.width;
      staticLayer.height = canvas.height;
      staticContext.setTransform(density, 0, 0, density, 0, 0);
      staticContext.lineWidth = 0.85;
      for (const path of paths) {
        staticContext.beginPath();
        path.points.forEach(([x, y], index) => {
          if (index) staticContext.lineTo(x, y);
          else staticContext.moveTo(x, y);
        });
        staticContext.strokeStyle = CYAN(path.opacity);
        staticContext.stroke();

        const [endX, endY] = path.points[path.points.length - 1];
        const bubble = staticContext.createRadialGradient(endX, endY, 0, endX, endY, 6);
        bubble.addColorStop(0, CYAN(Math.min(path.opacity + 0.14, 0.48)));
        bubble.addColorStop(0.45, CYAN(0.14));
        bubble.addColorStop(1, CYAN(0));
        staticContext.fillStyle = bubble;
        staticContext.fillRect(endX - 7, endY - 7, 14, 14);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      density = Math.min(window.devicePixelRatio || 1, budget.maxDensity);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      paths = width && height ? buildPaths(width, height) : [];
      pulseSprite = makeGlowSprite(7, PULSE[0], PULSE[1], density);
      drawStaticLayer();
    };

    const draw = (ms) => {
      const time = reduceRef.current ? 0 : ms * 0.001;
      context.clearRect(0, 0, width, height);
      if (staticLayer.width) context.drawImage(staticLayer, 0, 0, width, height);

      if (!reduceRef.current && pulseSprite) {
        for (const path of paths) {
          const loop = path.length + 60;
          const distance = (time * path.speed + path.phase * loop) % loop;
          if (distance >= path.length) continue;
          const [x, y] = pointAt(path, distance);
          context.drawImage(pulseSprite, x - 7, y - 7, 14, 14);
        }
      }

      context.lineWidth = 1;
      const step = width < 640 ? 10 : 8;
      for (const wave of waves) {
        context.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const across = x / Math.max(width, 1);
          const y =
            height * 0.5 +
            (wave.offset * height) / 344 +
            Math.sin(across * Math.PI * 2 * wave.frequency + wave.phase - time * wave.speed) *
              wave.amplitude *
              (height / 344);
          if (x === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = CYAN(wave.opacity);
        context.stroke();
      }
    };

    const tick = (ms) => {
      if (!running) return;
      const still = pausedRef.current || reduceRef.current;
      // Small tolerance so a 60 Hz display isn't rounded down to every other frame.
      if (still || ms - lastDraw >= frameInterval - 2) {
        lastDraw = ms;
        draw(ms);
      }
      if (!still) frame = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(() => {
      resize();
      if (pausedRef.current || reduceRef.current) draw(0);
    });
    observer.observe(canvas);
    const onChange = () => start();
    canvas.addEventListener("hero-circuit-sync", onChange);
    resize();
    start();

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("hero-circuit-sync", onChange);
    };
  }, []);

  useEffect(() => {
    canvasRef.current?.dispatchEvent(new Event("hero-circuit-sync"));
  }, [paused, reduce]);

  return (
    <div className="hero-circuit" aria-hidden>
      <div className="hero-circuit-wash" />
      <canvas ref={canvasRef} className="hero-circuit-canvas" />
    </div>
  );
}
