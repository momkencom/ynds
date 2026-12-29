import type { StorybookConfig } from "@storybook/react-vite";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const storybookDirectory = dirname(fileURLToPath(import.meta.url));
const storybookNodeModules = resolve(storybookDirectory, "node_modules");

const config: StorybookConfig = {
  stories: ["../packages/components/src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-themes",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {
    autodocs: "tag",
  },
  async viteFinal(viteConfig) {
    const existingAliases = Array.isArray(viteConfig.resolve?.alias)
      ? viteConfig.resolve.alias
      : Object.entries(viteConfig.resolve?.alias ?? {}).map(([find, replacement]) => ({ find, replacement }));
    return {
      ...viteConfig,
      root: storybookDirectory,
      esbuild: {
        ...viteConfig.esbuild,
        jsx: "automatic",
      },
      base: process.env.STORYBOOK_BASE ?? viteConfig.base ?? "/",
      resolve: {
        ...viteConfig.resolve,
        dedupe: [...new Set([...(viteConfig.resolve?.dedupe ?? []), "react", "react-dom"])],
        alias: [
          ...existingAliases,
          { find: "react-dom", replacement: resolve(storybookNodeModules, "react-dom") },
          { find: "react", replacement: resolve(storybookNodeModules, "react") },
        ],
      },
    };
  },
};

export default config;
