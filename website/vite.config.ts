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

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    versionPages(["design", "data", "running"]),
  ],
  build: {
    outDir: "docs",
  },
});
