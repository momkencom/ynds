# خطة قبول التجربة المؤسسية | Institutional pilot acceptance plan

**الحالة | Status:** مقترح تخطيطي غير معتمد | Proposed planning guidance; not authorized  
**الإصدار | Version:** 1.0.0  
**الجهة المشرفة تقنياً | Technical steward:** Momken  
**نطاق التسليم | Delivery scope:** خطة وقائمة مطابقة قابلة للتحقق؛ لا توجد تجربة مؤسسية قائمة أو مشاركة مؤكدة بموجب هذه الوثيقة.

## الملخص بالعربية

تحدد هذه الخطة طريقة مقترحة لاختيار جهة أو جهات للمشاركة في تقييم تقني محدود لنظام YNDS داخل بيئة اختبار تملكها المؤسسة. وهي ليست دعوة مشاركة، أو اتفاقية، أو اعتماداً وطنياً، أو شهادة مطابقة، أو إذناً بتشغيل خدمات حكومية في بيئة الإنتاج.

تظل مشاركة أي مؤسسة مشروطة بموافقتها المكتوبة، وتسمية راعٍ ومالك تقني، واعتماد نطاق محدود، ومراجعة حماية البيانات، وتأكيد حقوق الأصول والهوية، وخطة واضحة للخروج والتخلص من بيانات الاختبار. لا تُستخدم بيانات مواطنين أو سجلات إنتاج أو وثائق هوية أو أسرار وصول.

### 1. معايير اختيار المؤسسة

يُقترح اختيار مجموعة صغيرة من مؤسسة واحدة إلى ثلاث مؤسسات كحد أقصى، دون اعتبار ذلك هدفاً ملزماً أو إعلاناً عن جهات مشاركة. يجب تقييم:

- وجود راعٍ مؤسسي مخوّل بالموافقة على المشاركة والنطاق.
- وجود مسؤول تقني محدد يستطيع إدارة بيئة الاختبار والتكامل.
- وجود خدمة أو نموذج أولي محدود المخاطر ورحلات مستخدم واضحة.
- توفر بيئة اختبار غير إنتاجية خاضعة لسيطرة المؤسسة.
- الاقتصار على بيانات اصطناعية أو مجهّلة بشكل غير قابل للعكس.
- القدرة على اختبار العربية RTL والإنجليزية LTR عند انطباقهما.
- توفر مراجعين لإمكانية الوصول ولوحة المفاتيح وقارئ الشاشة والتكبير والأجهزة المختلفة.
- إمكانية إبقاء السمات والإضافات ضمن نطاق المؤسسة دون تعديل النواة المشتركة.
- وجود مسؤول للتغذية الراجعة واجتماعات متابعة.
- التحقق من حقوق الأصول المقدمة وعدم استخدام رموز وطنية أو شعارات غير مصرح بها.

يُرفض أو يؤجل أي طلب يشترط بيانات إنتاج شخصية، أو يتطلب اعتماد هوية وطنية غير مصرح بها، أو يفتقر إلى موافقة مكتوبة أو بيئة اختبار آمنة.

### 2. شروط البدء والتأهيل

قبل بدء أي نشاط، يجب توثيق الموافقة المكتوبة، والراعي المؤسسي، والمالك التقني، والنطاق، ومراجعة حماية البيانات، وبيئة الاختبار، وبيان البيانات الاصطناعية، وحقوق الأصول، وخطة الخروج والتخلص من البيانات.

يتضمن التأهيل شرح الفرق بين YNDS Core والإضافات المؤسسية، وآلية عقد السمات، ومساحات CSS المعزولة، وإعداد اللغة والاتجاه، ومصفوفة أحجام العرض، وقائمة مراجعة إمكانية الوصول، وقنوات الإبلاغ والتصعيد.

### 3. الجدول المقترح

مدة التخطيط المقترحة ثمانية أسابيع: أسبوع للاستعداد والاختيار، وأسبوع للتأهيل وخط الأساس، وثلاثة أسابيع للتكامل والتحقق، وأسبوعان للتقييم والتغذية الراجعة، وأسبوع للقرار والإغلاق. هذه مدة إرشادية قابلة للتغيير باتفاق مكتوب، وليست التزاماً زمنياً أو وعداً بالخدمة.

### 4. قائمة المطابقة

توجد القائمة القابلة للمعالجة آلياً في `pilot/conformance-checklist.template.json`، ويحدد `pilot/conformance-checklist.schema.json` شكل كل بند. وتشمل عشرة مجالات:

1. عزل النواة المشتركة والإضافات المؤسسية.
2. عقد السمات والتحقق من الألوان والتباين.
3. التوطين واتجاه العربية RTL والإنجليزية LTR.
4. إمكانية الوصول: لوحة المفاتيح وقارئات الشاشة والتكبير.
5. الاستجابة للأجهزة المحمولة واللوحية والمكتبية.
6. أمن بيئة الاختبار وإدارة الصلاحيات والأسرار.
7. الخصوصية والاقتصار على بيانات الاختبار.
8. الحوكمة وحقوق الأصول وحدود الاعتماد.
9. سجل التغذية الراجعة وتعيين المسؤوليات.
10. التشغيل والتراجع وسحب الصلاحيات والإغلاق.

كل بند إلزامي يجب أن ينجح مع دليل قابل للمراجعة. ولا يجوز تحويل بند إلزامي إلى «لا ينطبق» إلا بمبرر مكتوب ومرجع موافقة من الجهة المؤسسية المخوّلة. التوصية التقنية من Momken لا تحل محل موافقة المؤسسة أو أي جهة وطنية مختصة.

### 5. التغذية الراجعة

تستخدم المشكلات العامة في GitHub للأعطال والملاحظات التقنية غير الحساسة فقط. وتستخدم قناة الإبلاغ الأمني الخاصة المنشورة في المستودع للثغرات أو المواد الحساسة بعد التحقق من توفرها. أما الملاحظات التشغيلية غير العامة فتسجل في سجل خاص تتفق عليه المؤسسة.

يجب أن يتضمن البلاغ مرجع التجربة، والرحلة أو المكوّن، واللغة والاتجاه، والجهاز وحجم العرض، والسلوك المتوقع والفعلي، وخطوات إعادة الإنتاج، والخطورة، ومرجع دليل منقح. يمنع إرفاق بيانات مواطنين أو وثائق هوية أو كلمات مرور أو رموز وصول أو مفاتيح خاصة.

تمر الملاحظات بحالات: مستلمة، تحتاج معلومات، مقبولة، مخططة، قيد التنفيذ، محلولة، أو مرفوضة مع سبب. لا تنشئ هذه الخطة اتفاقية مستوى خدمة أو مهلة استجابة؛ وأي أوقات دعم يجب الاتفاق عليها كتابةً قبل البداية.

### 6. معايير النجاح والإيقاف والخروج

يُعد الإغلاق ناجحاً فقط عند اجتياز جميع البنود الإلزامية بالأدلة، وعدم وجود عائق حرج مفتوح في الأمن أو الخصوصية أو إمكانية الوصول أو عزل النواة، وتوثيق قرار الراعي المؤسسي، وإصدار تقرير يوضح القيود.

تُوقف التجربة عند فقدان أحد شروط البدء، أو ظهور ثغرة حرجة، أو تسرب بين المؤسسات، أو توسع النطاق، أو الحاجة إلى بيانات إنتاج، أو غموض حقوق الأصول. ويجوز الانسحاب عند سحب المؤسسة موافقتها أو طلب الجهة المخوّلة ذلك.

يشمل الإغلاق إيقاف التكاملات، وسحب الحسابات والرموز المؤقتة، والتخلص من بيانات الاختبار وفق الاتفاق المكتوب، والاحتفاظ بالأدلة التقنية المصرح بها فقط، وأرشفة الملاحظات غير المحسومة مع مالك وحالة. ولا يسمح الانتقال إلى الإنتاج إلا بمراجعة جاهزية مستقلة وموافقة مكتوبة منفصلة.

### 7. حدود السلطة والادعاءات

Momken جهة إشراف تقني وليست جهة اعتماد حكومي. تملك المؤسسة قرار المشاركة ونطاقها وبياناتها وقيم سماتها المحلية. وتظل المصادقة الوطنية أو اعتماد الهوية الرسمية أو أي تأييد حكومي ملزم من اختصاص جهة وطنية مخوّلة تحدد بصورة مستقلة.

لا تثبت التجربة اعتماد YNDS وطنياً، ولا تمثل مؤسسة واحدة جميع المؤسسات اليمنية، ولا تمنح إذناً بالإنتاج أو باستخدام ألوان أو خطوط أو شعارات وطنية رسمية.

## English reference

### Purpose and non-authoritative status

This plan describes a proposed, limited technical evaluation of YNDS in an institution-controlled non-production environment. It is not an invitation, participation agreement, national certification, conformance certificate, procurement decision, production authorization, or government endorsement. No participating institution is implied by publication of this plan.

### Selection and onboarding

A small cohort of one to three institutions is a planning recommendation only. Each participant must provide written consent, a named institutional sponsor, a technical owner, a bounded low-risk scope, a non-production environment, a data-protection review, synthetic or irreversibly anonymized test data, verified asset rights, and an exit/data-disposal plan.

The institution must be able to review Arabic RTL and English LTR where applicable, responsive viewports, keyboard operation, screen-reader behavior, zoom/reflow, and institution-scoped theme isolation. Reject or defer any pilot that requires production citizen data, unapproved national identity assets, or undocumented authority.

### Proposed eight-week sequence

- Week 1: readiness and selection.
- Week 2: onboarding and baseline.
- Weeks 3–5: integration and validation.
- Weeks 6–7: evaluation and feedback.
- Week 8: decision and closeout.

This is a proposed planning sequence, not a delivery promise or service-level commitment.

### Conformance and evidence

The machine-readable checklist covers Core isolation, theme contract, localization, accessibility, responsive behavior, security, privacy, governance, feedback, and operations. Every mandatory item must pass with evidence. A mandatory not-applicable result requires a written rationale and an approval reference from the designated institutional authority.

### Feedback, pause, and exit

Public GitHub issues are for non-sensitive technical feedback only. Vulnerabilities and sensitive information must use the repository's verified private disclosure route. Never submit citizen information, identity documents, credentials, secrets, or private institutional records.

Pause the pilot if a mandatory precondition fails, a critical security/privacy/accessibility/isolation issue appears, scope expands, production data becomes necessary, or asset rights are unclear. Closeout requires disabling integrations and temporary access, disposing of test data under the written agreement, retaining only approved minimized evidence, and documenting unresolved feedback.

A successful pilot is limited evidence about the tested scope and environment. It is not national certification, proof of universal accessibility, or authority to deploy in production. Any production phase or official identity use requires separate written authorization and readiness review.

## Implementation status

| Capability | Status |
| --- | --- |
| Selection, onboarding, and exit criteria | Defined |
| Machine-readable pilot plan | Implemented |
| Conformance checklist template and schema | Implemented |
| Checklist evidence/status validator | Implemented and tested |
| Automated CI pilot-plan gate | Added |
| Actual institution participation | Not started / not claimed |
| Production authorization | Not granted |
| Government endorsement | Not claimed |
