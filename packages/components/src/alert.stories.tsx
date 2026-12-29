import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "./alert";

const meta = {
  title: "Components/Feedback/Alert",
  component: Alert,
  tags: ["autodocs"],
  args: {
    variant: "info",
    children: "تم استلام طلبك بنجاح، وسيتم إشعارك عند تحديث الحالة.",
  },
  argTypes: {
    variant: { control: "select", options: ["info", "success", "warning", "danger"] },
    role: { control: "radio", options: ["status", "alert"] },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Information: Story = {};
export const Success: Story = { args: { variant: "success", children: "تم حفظ البيانات بنجاح." } };
export const Warning: Story = { args: { variant: "warning", children: "يرجى مراجعة البيانات قبل المتابعة." } };
export const Error: Story = { args: { variant: "danger", role: "alert", children: "تعذّر إكمال العملية. حاول مرة أخرى." } };
