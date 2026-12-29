import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActivityLog } from "./activity-log";
import { ApprovalWorkflow } from "./approval-workflow";
import { DocumentReviewList } from "./document-review-list";

function WorkflowShowcase() {
  return (
    <div className="storybook-stack">
      <DocumentReviewList
        title="المستندات المطلوبة"
        missingLabel="مطلوب"
        submittedLabel="تم الإرسال"
        reviewingLabel="قيد المراجعة"
        acceptedLabel="مقبول"
        rejectedLabel="يتطلب التعديل"
        documents={[
          { id: "identity", title: "إثبات الهوية", filename: "identity-card.pdf", status: "accepted", dateTime: "2026-12-20T09:30:00+03:00", dateLabel: "20 ديسمبر 2026" },
          { id: "address", title: "إثبات العنوان", status: "reviewing" },
          { id: "form", title: "نموذج الطلب", status: "missing" },
        ]}
      />
      <ApprovalWorkflow
        title="مسار الاعتماد"
        approvedLabel="تمت الموافقة"
        currentLabel="بانتظار القرار"
        pendingLabel="قادم"
        returnedLabel="أُعيد للتعديل"
        rejectedLabel="مرفوض"
        steps={[
          { id: "clerk", title: "مراجعة الموظف", role: "موظف الاستقبال", status: "approved", dateTime: "2026-12-20T09:30:00+03:00" },
          { id: "manager", title: "اعتماد المدير", role: "مدير الإدارة", status: "current" },
          { id: "director", title: "المصادقة النهائية", role: "الجهة المختصة", status: "pending" },
        ]}
      />
      <ActivityLog
        title="سجل الإجراءات"
        entries={[
          { id: "created", actor: "نظام الخدمات", action: "استلم الطلب", description: "تم إنشاء رقم مرجعي للطلب.", dateTime: "2026-12-20T09:30:00+03:00", dateLabel: "20 ديسمبر 2026، 9:30 صباحاً" },
          { id: "review", actor: "الموظف المختص", action: "بدأ مراجعة الوثائق", dateTime: "2026-12-21T11:00:00+03:00", dateLabel: "21 ديسمبر 2026، 11:00 صباحاً" },
        ]}
      />
    </div>
  );
}

const meta = {
  title: "Government patterns/Document and approval workflows",
  component: WorkflowShowcase,
  tags: ["autodocs"],
} satisfies Meta<typeof WorkflowShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
