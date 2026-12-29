import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ServiceCatalog } from "./service-catalog";

const meta = {
  title: "Government patterns/Service catalogue",
  component: ServiceCatalog,
  tags: ["autodocs"],
  args: {
    title: "الخدمات الحكومية",
    searchLabel: "ابحث عن خدمة",
    searchPlaceholder: "اكتب اسم الخدمة أو كلمة مفتاحية",
    categoryLabel: "التصنيف",
    allCategoriesLabel: "جميع التصنيفات",
    resultsLabel: "خدمات",
    viewServiceLabel: "عرض تفاصيل الخدمة",
    emptyTitle: "لا توجد خدمات",
    emptyDescription: "جرّب تغيير كلمات البحث أو التصنيف.",
    services: [
      { id: "birth", title: "إصدار شهادة ميلاد", description: "طلب إصدار شهادة ميلاد للمواطن.", href: "#birth", category: "الأحوال المدنية", keywords: ["شهادة", "ميلاد"] },
      { id: "identity", title: "تجديد البطاقة الشخصية", description: "تجديد وثيقة الهوية الوطنية.", href: "#identity", category: "الأحوال المدنية", keywords: ["هوية", "تجديد"] },
      { id: "business", title: "تسجيل منشأة", description: "تسجيل منشأة تجارية جديدة.", href: "#business", category: "الأعمال", keywords: ["تجارة", "سجل"] },
    ],
  },
} satisfies Meta<typeof ServiceCatalog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ArabicRTL: Story = {};
