import type { StorybookConfig } from "@storybook/react-vite";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const storybookDirectory = dirname(fileURLToPath(import.meta.url));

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
        alias: [
          ...existingAliases,
          { find: "react-dom", replacement: resolve(storybookDirectory, "node_modules/react-dom") },
          { find: "react", replacement: resolve(storybookDirectory, "node_modules/react") },
        ],
      },
    };
  },
};

export default config;
