import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ApplicationTracking } from "./application-tracking";

const meta = {
  title: "Government patterns/Application tracking",
  component: ApplicationTracking,
  tags: ["autodocs"],
  args: {
    title: "متابعة الطلب",
    referenceNumber: "CIV-2026-001284",
    referenceLabel: "رقم المرجع",
    currentStatus: "قيد مراجعة الوثائق",
    currentStatusLabel: "الحالة الحالية",
    timelineLabel: "مراحل معالجة الطلب",
    completedLabel: "مكتمل",
    currentLabel: "جارٍ التنفيذ",
    upcomingLabel: "قادم",
    attentionLabel: "يتطلب إجراء",
    steps: [
      { id: "received", title: "استلام الطلب", description: "تم استلام الطلب وإصدار رقم مرجعي.", state: "completed", dateTime: "2026-12-20T09:30:00+03:00", dateLabel: "20 ديسمبر 2026" },
      { id: "review", title: "مراجعة الوثائق", description: "تتحقق الجهة المختصة من المستندات.", state: "current", dateLabel: "قيد المراجعة" },
      { id: "decision", title: "اعتماد الطلب", state: "upcoming" },
    ],
  },
} satisfies Meta<typeof ApplicationTracking>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ArabicRTL: Story = {};
