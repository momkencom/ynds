import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "./input";
import { Tabs } from "./tabs";

function AccessibilityShowcase() {
  return (
    <div
      className="storybook-stack"
      style={{
        display: "grid",
        gap: "1.5rem",
        width: "100%",
        maxWidth: "48rem",
        marginInline: "auto",
        padding: "1rem",
      }}
    >
      <section aria-labelledby="accessibility-ltr-heading">
        <h2 id="accessibility-ltr-heading">LTR keyboard navigation</h2>
        <Tabs
          dir="ltr"
          items={[
            {
              key: "overview",
              label: "Overview",
              content: <p>Overview content for the English interface.</p>,
            },
            {
              key: "requirements",
              label: "Requirements",
              content: <p>Requirements content for the English interface.</p>,
            },
          ]}
        />
      </section>

      <section aria-labelledby="accessibility-rtl-heading">
        <h2 id="accessibility-rtl-heading">التنقل بلوحة المفاتيح RTL</h2>
        <Tabs
          dir="rtl"
          items={[
            {
              key: "overview",
              label: "نظرة عامة",
              content: <p>محتوى النظرة العامة للواجهة العربية.</p>,
            },
            {
              key: "requirements",
              label: "المتطلبات",
              content: <p>محتوى المتطلبات للواجهة العربية.</p>,
            },
          ]}
        />
      </section>

      <section aria-labelledby="accessibility-form-heading">
        <h2 id="accessibility-form-heading">دلالات النموذج</h2>
        <label htmlFor="accessibility-example-input">رقم الهوية</label>
        <Input
          id="accessibility-example-input"
          invalid
          aria-describedby="accessibility-example-error"
        />
        <p id="accessibility-example-error">يرجى إدخال رقم هوية صالح.</p>
      </section>
    </div>
  );
}

const meta = {
  title: "Accessibility/Keyboard and semantics",
  component: AccessibilityShowcase,
  tags: ["autodocs"],
} satisfies Meta<typeof AccessibilityShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const KeyboardAndFormSemantics: Story = {};
