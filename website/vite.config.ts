import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

/** Hover styles are for a mouse only. On a touch screen they would stick after a tap. The
 * class is set in library/live.ts, and :where keeps each rule as strong as it was. */
const hoverNeedsMouse = {
  postcssPlugin: "hover-needs-mouse",
  Once: (css: {
    walkRules: (each: (rule: { selector: string }) => void) => void;
  }) =>
    css.walkRules((rule) => {
      if (rule.selector.includes(":hover"))
        rule.selector = rule.selector.replace(
          /(?<!\\):hover\b/g,
          ":where(.mouse *):hover",
        );
    }),
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  css: { postcss: { plugins: [hoverNeedsMouse] } },
  build: {
    outDir: "docs",
  },
});
