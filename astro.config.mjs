// @ts-check
import { defineConfig } from "astro/config";

import preact from "@astrojs/preact";

// For LaTeX things!
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export default defineConfig({
  site: "https://burritotortilla.com",
  integrations: [preact()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  },
});
