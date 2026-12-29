import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "./input";

const meta = {
  title: "Components/Forms/Input",
  component: Input,
  tags: ["autodocs"],
  args: {
    id: "national-id",
    type: "text",
    placeholder: "أدخل رقم الهوية",
  },
  render: (args) => (
    <div className="storybook-field">
      <label htmlFor="national-id">رقم الهوية</label>
      <Input {...args} id="national-id" />
    </div>
  ),
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = {
  args: { invalid: true, "aria-describedby": "national-id-error" },
  render: (args) => (
    <div className="storybook-field">
      <label htmlFor="national-id">رقم الهوية</label>
      <Input {...args} id="national-id" />
      <p id="national-id-error">يرجى إدخال رقم هوية صحيح.</p>
    </div>
  ),
};
