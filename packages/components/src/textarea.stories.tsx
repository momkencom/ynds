import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "./textarea";

const meta = {
  title: "Components/Forms/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  args: {
    id: "request-reason",
    rows: 4,
    placeholder: "اكتب تفاصيل الطلب...",
  },
  render: (args) => (
    <div className="storybook-field">
      <label htmlFor="request-reason">تفاصيل الطلب</label>
      <Textarea {...args} id="request-reason" />
    </div>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
