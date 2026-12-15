"use client";

import * as stylex from "@stylexjs/stylex";
import { useSyncExternalStore } from "react";
import ReactSnowfall from "react-snowfall";
import { useSnow } from "./useSnow";
import { useTheme } from "./useTheme";

const LIGHT_THEME_SNOW = "#9fb2c6";
const DARK_THEME_SNOW = "#f4f7fa";
const PHONE_QUERY = "(max-width: 640px)";
const PHONE_FLAKES = 60;
const DESKTOP_FLAKES = 140;

function subscribeToPhone(onChange: () => void) {
  const media = matchMedia(PHONE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function Snowfall() {
  const snow = useSnow();
  const theme = useTheme();
  const isPhone = useSyncExternalStore(
    subscribeToPhone,
    () => matchMedia(PHONE_QUERY).matches,
    () => false,
  );

  if (!snow?.isOn || theme === null) return null;

  return (
    <div aria-hidden="true" {...stylex.props(styles.layer)}>
      <ReactSnowfall
        color={theme === "dark" ? DARK_THEME_SNOW : LIGHT_THEME_SNOW}
        snowflakeCount={isPhone ? PHONE_FLAKES : DESKTOP_FLAKES}
        radius={[0.5, 3]}
        speed={[0.4, 1.4]}
        wind={[-0.4, 1.2]}
        opacity={theme === "dark" ? [0.3, 0.9] : [0.45, 0.95]}
      />
    </div>
  );
}

const styles = stylex.create({
  layer: {
    position: "fixed",
    inset: 0,
    pointerEvents: "none",
    zIndex: 40,
  },
});
