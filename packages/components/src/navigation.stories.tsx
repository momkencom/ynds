import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumb } from "./breadcrumb";
import { Tabs } from "./tabs";

function NavigationShowcase() {
  return (
    <div className="storybook-stack">
      <Breadcrumb
        label="مسار التنقل"
        items={[
          { label: "الرئيسية", href: "#" },
          { label: "الخدمات", href: "#" },
          { label: "تفاصيل الخدمة" },
        ]}
      />
      <Tabs
        items={[
          { key: "overview", label: "نظرة عامة", content: <p>معلومات الخدمة وشروط الاستفادة منها.</p> },
          { key: "requirements", label: "المتطلبات", content: <p>قائمة الوثائق والمتطلبات اللازمة.</p> },
          { key: "steps", label: "الخطوات", content: <p>الخطوات المطلوبة لإكمال الخدمة.</p> },
        ]}
      />
    </div>
  );
}

const meta = {
  title: "Components/Navigation/Breadcrumb and Tabs",
  component: NavigationShowcase,
  tags: ["autodocs"],
} satisfies Meta<typeof NavigationShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
