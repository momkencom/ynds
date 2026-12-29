import type { TestRunnerConfig } from "@storybook/test-runner";
import { getStoryContext } from "@storybook/test-runner";

const ACCESSIBILITY_STORY = "Accessibility/Keyboard and semantics";

const config: TestRunnerConfig = {
  async preVisit(page) {
    await page.emulateMedia({ reducedMotion: "reduce" });
  },
  async postVisit(page, context) {
    const storyContext = await getStoryContext(page, context);
    if (storyContext.parameters?.a11y?.test === "off") return;
    if (context.title !== ACCESSIBILITY_STORY) return;

    const root = page.locator("#storybook-root");

    for (const direction of [
      { value: "ltr", key: "ArrowRight" },
      { value: "rtl", key: "ArrowLeft" },
    ]) {
      const tablist = root.locator(`[dir="${direction.value}"] [role="tablist"]`).first();
      if ((await tablist.count()) !== 1) {
        throw new Error(`Expected one ${direction.value.toUpperCase()} tablist in the accessibility story.`);
      }

      const tabs = tablist.getByRole("tab");
      if ((await tabs.count()) < 2) {
        throw new Error(`Expected at least two tabs for ${direction.value.toUpperCase()} keyboard coverage.`);
      }

      await tabs.nth(0).focus();
      await page.keyboard.press(direction.key);

      const selected = await tabs.nth(1).getAttribute("aria-selected");
      const focused = await tabs.nth(1).evaluate((element) => element === document.activeElement);
      if (selected !== "true" || !focused) {
        throw new Error(
          `${direction.value.toUpperCase()} ${direction.key} must select and focus the next tab.`,
        );
      }
    }

    const input = root.locator("#accessibility-example-input");
    const label = root.locator('label[for="accessibility-example-input"]');
    const description = root.locator('[id="accessibility-example-error"]');

    if (
      (await input.count()) !== 1 ||
      (await label.count()) !== 1 ||
      (await description.count()) !== 1
    ) {
      throw new Error("The form example must expose one input, its associated label, and its error description.");
    }

    if (
      (await input.getAttribute("aria-invalid")) !== "true" ||
      (await input.getAttribute("aria-describedby")) !== "accessibility-example-error"
    ) {
      throw new Error("The invalid input must expose its invalid state and programmatic error description.");
    }

    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const horizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      if (horizontalOverflow) {
        throw new Error(`The accessibility fixture must not overflow horizontally at ${width}px.`);
      }
    }
  },
};

export default config;
