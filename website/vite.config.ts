import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

/** GitHub Pages serves /data from data.html. Each is the homepage under its own address. */
const versionPages = (names: string[]): Plugin => ({
  name: "version-pages",
  apply: "build",
  enforce: "post",
  generateBundle(_, bundle) {
    const index = bundle["index.html"];
    if (index?.type !== "asset") this.error("index.html is missing");
    const html = String(index.source);
    for (const name of names) {
      const source = html.replace(
        'content="https://pierceseigne.com/"',
        `content="https://pierceseigne.com/${name}"`,
      );
      if (source === html) this.error("index.html has no og:url to replace");
      this.emitFile({ type: "asset", fileName: `${name}.html`, source });
    }
  },
});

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
    versionPages(["design", "data", "running"]),
  ],
  css: { postcss: { plugins: [hoverNeedsMouse] } },
  build: {
    outDir: "docs",
  },
});
