import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./badge";

const meta = {
  title: "Components/Feedback/Badge",
  component: Badge,
  tags: ["autodocs"],
  args: {
    variant: "success",
    children: "مكتمل",
  },
  argTypes: {
    variant: { control: "select", options: ["success", "warning", "danger", "info", "neutral"] },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};
export const Pending: Story = { args: { variant: "warning", children: "قيد المراجعة" } };
export const Rejected: Story = { args: { variant: "danger", children: "يتطلب إجراء" } };
