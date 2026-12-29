import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";

const meta = {
  title: "Components/Actions/Button",
  component: Button,
  tags: ["autodocs"],
  args: {
    children: "إرسال الطلب",
    variant: "primary",
    size: "md",
  },
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "outline", "ghost", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary", children: "حفظ كمسودة" } };
export const Outline: Story = { args: { variant: "outline", children: "إلغاء" } };
export const Danger: Story = { args: { variant: "danger", children: "حذف الطلب" } };
export const Loading: Story = { args: { loading: true, children: "جارٍ الإرسال" } };
