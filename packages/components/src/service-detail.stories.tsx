import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { ServiceDetail } from "./service-detail";

const meta = {
  title: "Government patterns/Service detail",
  component: ServiceDetail,
  tags: ["autodocs"],
  args: {
    title: "إصدار شهادة ميلاد",
    summary: "خدمة تمكّن المستفيد من تقديم طلب إصدار شهادة ميلاد ومتابعة حالة الطلب إلكترونياً.",
    category: "الأحوال المدنية",
    metadata: [
      { label: "المدة المتوقعة", value: "3 أيام عمل" },
      { label: "الرسوم", value: "حسب اللائحة المعتمدة" },
      { label: "قناة التقديم", value: "إلكترونية أو عبر مكتب الخدمة" },
    ],
    sections: [
      { title: "المتطلبات", content: <ul><li>إثبات الهوية.</li><li>بيانات الواقعة.</li></ul> },
      { title: "خطوات التقديم", content: <ol><li>تعبئة النموذج.</li><li>إرفاق الوثائق.</li><li>إرسال الطلب.</li></ol> },
    ],
    action: <Button>ابدأ الطلب</Button>,
  },
} satisfies Meta<typeof ServiceDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
