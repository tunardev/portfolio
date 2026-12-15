"use client";

import * as stylex from "@stylexjs/stylex";
import { colors, durations, easings, radii, sizes } from "@/styles/tokens.stylex";
import { setSnow, useSnow } from "./useSnow";

export function SnowToggle() {
  const snow = useSnow();

  if (!snow?.isWinter) return null;

  return (
    <button
      type="button"
      {...stylex.props(styles.toggle, snow.isOn && styles.on)}
      onClick={() => setSnow(!snow.isOn)}
      aria-pressed={snow.isOn}
      aria-label={snow.isOn ? "Turn off falling snow" : "Turn on falling snow"}
      title={snow.isOn ? "Stop the snow" : "Let it snow"}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        aria-hidden="true"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 1.8v14.4M2.8 5.4l12.4 7.2M2.8 12.6l12.4-7.2" />
        <path d="M7.2 3.2 9 4.6l1.8-1.4M7.2 14.8 9 13.4l1.8 1.4" />
        <path d="M3.3 7.6l2.2-.5-.7-2.1M14.7 10.4l-2.2.5.7 2.1M3.3 10.4l2.2.5-.7 2.1M14.7 7.6l-2.2-.5.7-2.1" />
      </svg>
    </button>
  );
}

const styles = stylex.create({
  toggle: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    inlineSize: sizes.control,
    blockSize: sizes.control,
    borderRadius: radii.md,
    opacity: 0.55,
    transform: { default: null, ":hover": "rotate(30deg)", ":focus-visible": "rotate(30deg)" },
    color: { default: colors.inkSoft, ":hover": colors.ink, ":focus-visible": colors.ink },
    backgroundColor: { default: null, ":hover": colors.wash, ":focus-visible": colors.wash },
    transition: `transform ${durations.calm} ${easings.out}, background-color ${durations.fast} ease, color ${durations.fast} ease, opacity ${durations.fast} ease`,
  },
  on: {
    opacity: 1,
  },
});
