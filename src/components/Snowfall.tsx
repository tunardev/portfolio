"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect } from "react";
import { colors } from "@/styles/tokens.stylex";

const WINTER_MONTHS = new Set([11, 0, 1]);
const LIGHT_THEME_SNOW = "rgb(150, 170, 192)";
const DARK_THEME_SNOW = "rgb(255, 255, 255)";
const AREA_PER_FLAKE = 7000;
const MAX_FLAKES = 220;
const SPRITE_SIZE = 64;
const MAX_STEP = 0.05;
const MAX_DPR = 2;

type Layer = {
  share: number;
  radius: [number, number];
  speed: [number, number];
  alpha: [number, number];
  sway: [number, number];
};

const LAYERS: Layer[] = [
  { share: 0.6, radius: [0.7, 1.3], speed: [9, 18], alpha: [0.35, 0.55], sway: [6, 14] },
  { share: 0.32, radius: [1.4, 2.4], speed: [20, 34], alpha: [0.55, 0.8], sway: [12, 24] },
  { share: 0.08, radius: [3, 5], speed: [38, 58], alpha: [0.45, 0.7], sway: [20, 36] },
];

type Flake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  alpha: number;
  sway: number;
  swayRate: number;
  phase: number;
  windFactor: number;
};

function between([low, high]: [number, number]): number {
  return low + Math.random() * (high - low);
}

function pickLayer(): Layer {
  let roll = Math.random();

  for (const layer of LAYERS) {
    if (roll < layer.share) return layer;
    roll -= layer.share;
  }

  return LAYERS[0];
}

function createFlake(width: number, height: number, isAnywhere: boolean): Flake {
  const layer = pickLayer();
  const radius = between(layer.radius);

  return {
    x: Math.random() * width,
    y: isAnywhere ? Math.random() * height : -radius * 4,
    radius,
    speed: between(layer.speed),
    alpha: between(layer.alpha),
    sway: between(layer.sway),
    swayRate: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    windFactor: radius / 5,
  };
}

function createSprite(color: string): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;

  const center = SPRITE_SIZE / 2;
  const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.35, color.replace("rgb(", "rgba(").replace(")", ", 0.85)"));
  gradient.addColorStop(0.7, color.replace("rgb(", "rgba(").replace(")", ", 0.25)"));
  gradient.addColorStop(1, color.replace("rgb(", "rgba(").replace(")", ", 0)"));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  return sprite;
}

function isDarkColor(color: string): boolean {
  const channels =
    color
      .match(/\d+(\.\d+)?/g)
      ?.slice(0, 3)
      .map(Number) ?? [];
  if (channels.length < 3) return false;
  const [red, green, blue] = channels;

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue < 128;
}

function windAt(seconds: number): number {
  return Math.sin(seconds / 7) * 10 + Math.sin(seconds / 3.1 + 1.3) * 5 + Math.sin(seconds / 13 + 4) * 8;
}

export function Snowfall() {
  useEffect(() => {
    if (!WINTER_MONTHS.has(new Date().getMonth())) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.setAttribute("aria-hidden", "true");
    canvas.className = stylex.props(styles.canvas).className ?? "";
    document.body.appendChild(canvas);

    let sprite = createSprite(DARK_THEME_SNOW);
    const readTheme = () => {
      canvas.style.color = colors.ink;
      const ink = getComputedStyle(canvas).color;
      canvas.style.removeProperty("color");
      sprite = createSprite(isDarkColor(ink) ? LIGHT_THEME_SNOW : DARK_THEME_SNOW);
    };
    readTheme();

    const themeObserver = new MutationObserver(readTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const colorScheme = matchMedia("(prefers-color-scheme: dark)");
    colorScheme.addEventListener("change", readTheme);

    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;

      const count = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE));
      flakes = flakes.slice(0, count);
      while (flakes.length < count) flakes.push(createFlake(width, height, true));
    };
    resize();
    window.addEventListener("resize", resize);

    let previous = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const step = Math.min(MAX_STEP, (now - previous) / 1000);
      previous = now;

      const seconds = now / 1000;
      const wind = windAt(seconds);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        const swayVelocity = Math.cos(seconds * flake.swayRate + flake.phase) * flake.sway;
        flake.x += (swayVelocity + wind * flake.windFactor) * step;
        flake.y += flake.speed * step;

        const size = flake.radius * 4;
        if (flake.y - size > height) Object.assign(flake, createFlake(width, height, false));
        if (flake.x < -size) flake.x = width + size;
        if (flake.x > width + size) flake.x = -size;

        ctx.globalAlpha = flake.alpha;
        ctx.drawImage(sprite, flake.x - size / 2, flake.y - size / 2, size, size);
      }

      raf = requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === "visible") {
        previous = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const stop = () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      colorScheme.removeEventListener("change", readTheme);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotion.removeEventListener("change", handleMotionChange);
      canvas.remove();
    };

    const handleMotionChange = () => {
      if (reducedMotion.matches) stop();
    };
    reducedMotion.addEventListener("change", handleMotionChange);

    raf = requestAnimationFrame(frame);
    return stop;
  }, []);

  return null;
}

const styles = stylex.create({
  canvas: {
    position: "fixed",
    inset: 0,
    inlineSize: "100%",
    blockSize: "100%",
    pointerEvents: "none",
    zIndex: 40,
  },
});
