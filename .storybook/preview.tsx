import React from "react";
import type { Preview, Renderer } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";
import { INITIAL_VIEWPORTS } from "storybook/viewport";
import "../packages/tokens/src/theme.css";
import "../packages/typography/src/typography.css";
import "../packages/rtl/src/direction.css";
import "../packages/components/src/components.css";
import "./preview.css";

const preview: Preview = {
  globalTypes: {
    direction: {
      description: "Switch between Arabic RTL and English LTR layouts.",
      toolbar: {
        title: "Direction",
        icon: "globe",
        items: [
          { value: "rtl", title: "العربية — RTL" },
          { value: "ltr", title: "English — LTR" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    direction: "rtl",
    viewport: { value: "mobile", isRotated: false },
  },
  decorators: [
    withThemeByClassName<Renderer>({
      themes: {
        light: "ynds-storybook-light",
        dark: "ynds-storybook-dark",
      },
      defaultTheme: "light",
      parentSelector: "html",
    }),
    (Story, context) => {
      const direction = context.globals.direction === "ltr" ? "ltr" : "rtl";
      return (
        <div
          className="ynds-theme ynds-typography ynds-storybook-canvas"
          lang={direction === "rtl" ? "ar" : "en"}
          dir={direction}
        >
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    a11y: {
      test: "error",
      config: {
        rules: [{ id: "color-contrast", enabled: true }],
      },
    },
    controls: {
      expanded: true,
    },
    viewport: {
      options: {
        ...INITIAL_VIEWPORTS,
        mobile: {
          name: "Mobile — 360px",
          styles: { width: "360px", height: "800px" },
          type: "mobile",
        },
        mobileLarge: {
          name: "Mobile — 390px",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
        tablet: {
          name: "Tablet — 768px",
          styles: { width: "768px", height: "1024px" },
          type: "tablet",
        },
        laptop: {
          name: "Laptop — 1280px",
          styles: { width: "1280px", height: "800px" },
          type: "desktop",
        },
        desktop: {
          name: "Desktop — 1440px",
          styles: { width: "1440px", height: "900px" },
          type: "desktop",
        },
      },
    },
    options: {
      storySort: {
        method: "alphabetical",
      },
    },
  },
};

export default preview;
