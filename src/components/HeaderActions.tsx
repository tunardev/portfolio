import * as stylex from "@stylexjs/stylex";
import { SnowToggle } from "./SnowToggle";
import { ThemeToggle } from "./ThemeToggle";

export function HeaderActions() {
  return (
    <div {...stylex.props(styles.actions)}>
      <SnowToggle />
      <ThemeToggle />
    </div>
  );
}

const styles = stylex.create({
  actions: {
    display: "flex",
    alignItems: "center",
    gap: 4,
  },
});
