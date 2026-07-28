import type {
  Organization,
  User,
  IdeaCategory,
  StrategicGoal,
  Idea,
  IdeaStatusHistory,
  Evaluation,
  Recommendation,
  Decision,
  Project,
  ProjectMember,
  ProjectRequirement,
  ProjectUpdate,
  Notification,
  AuditLog,
  Role,
  OrganizationSettings,
  IdeaStatus,
} from "../types";

const ORG_ID = "org-001";
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

// ----------------------------------------------------------------------------
// Organization
// ----------------------------------------------------------------------------

export const organization: Organization = {
  id: ORG_ID,
  name: "وزارة الموارد البشرية والتنمية الاجتماعية",
  nameEn: "Ministry of Human Resources and Social Development",
  description:
    "جهة حكومية معنية بتطوير سياسات وبرامج الموارد البشرية والتنمية الاجتماعية، وتتبنى منصة منارة لإدارة وحوكمة دورة حياة الابتكار المؤسسي.",
  status: "ACTIVE",
  contactEmail: "innovation@hrsd.gov.sa",
  contactPhone: "+966 11 800 0000",
  sector: "القطاع الحكومي",
  createdAt: daysAgo(420),
  updatedAt: daysAgo(3),
};

export const orgSettings: OrganizationSettings = {
  organizationId: ORG_ID,
  name: organization.name,
  description: organization.description,
  contactEmail: organization.contactEmail,
  contactPhone: organization.contactPhone,
  sector: organization.sector,
  status: organization.status,
  workflow: {
    requireEvaluationBeforeDecision: true,
    allowIdeaWithdrawalAfterApproval: false,
    autoNotifyStakeholdersOnDecision: true,
    defaultDecisionSlaDays: 10,
  },
  notificationPreferences: {
    notifyOnNewIdea: true,
    notifyOnDecision: true,
    notifyOnProjectUpdate: true,
    dailyDigest: false,
  },
};

// ----------------------------------------------------------------------------
// Users
// ----------------------------------------------------------------------------

export const currentUser: User = {
  id: "user-admin-1",
  organizationId: ORG_ID,
  fullName: "منيرة عبدالله القحطاني",
  email: "munira.alqahtani@hrsd.gov.sa",
  phone: "+966 50 111 2233",
  role: "ORG_ADMIN",
  jobTitle: "مسؤول الجهة — إدارة الابتكار المؤسسي",
  department: "الإدارة العامة للتخطيط والابتكار",
  status: "ACTIVE",
  createdAt: daysAgo(400),
  lastActivityAt: daysAgo(0),
};

export const users: User[] = [
  currentUser,
  {
    id: "user-002",
    organizationId: ORG_ID,
    fullName: "فيصل ماجد العتيبي",
    email: "faisal.alotaibi@hrsd.gov.sa",
    phone: "+966 55 222 3344",
    role: "INNOVATION_SPECIALIST",
    jobTitle: "أخصائي ابتكار أول",
    department: "الإدارة العامة للتخطيط والابتكار",
    status: "ACTIVE",
    createdAt: daysAgo(380),
    lastActivityAt: daysAgo(0),
  },
  {
    id: "user-003",
    organizationId: ORG_ID,
    fullName: "سارة إبراهيم الدوسري",
    email: "sara.aldosari@hrsd.gov.sa",
    phone: "+966 56 333 4455",
    role: "INNOVATION_SPECIALIST",
    jobTitle: "أخصائي ابتكار",
    department: "الإدارة العامة للتخطيط والابتكار",
    status: "ACTIVE",
    createdAt: daysAgo(310),
    lastActivityAt: daysAgo(1),
  },
  {
    id: "user-004",
    organizationId: ORG_ID,
    fullName: "خالد سعد المطيري",
    email: "khalid.almutairi@hrsd.gov.sa",
    role: "INTERNAL_INNOVATOR",
    jobTitle: "أخصائي تجربة المستفيدين",
    department: "إدارة خدمة المستفيدين",
    status: "ACTIVE",
    createdAt: daysAgo(200),
    lastActivityAt: daysAgo(2),
    ideasSubmitted: 4,
    ideasApproved: 1,
    projectsInvolved: 1,
  },
  {
    id: "user-005",
    organizationId: ORG_ID,
    fullName: "نورة علي الشهري",
    email: "noura.alshehri@hrsd.gov.sa",
    role: "INTERNAL_INNOVATOR",
    jobTitle: "محللة نظم",
    department: "إدارة تقنية المعلومات",
    status: "ACTIVE",
    createdAt: daysAgo(260),
    lastActivityAt: daysAgo(5),
    ideasSubmitted: 3,
    ideasApproved: 2,
    projectsInvolved: 2,
  },
  {
    id: "user-006",
    organizationId: ORG_ID,
    fullName: "عبدالرحمن يوسف الحربي",
    email: "abdulrahman.alharbi@hrsd.gov.sa",
    role: "INTERNAL_INNOVATOR",
    jobTitle: "مشرف تشغيل ميداني",
    department: "الإدارة العامة للتشغيل",
    status: "SUSPENDED",
    createdAt: daysAgo(150),
    lastActivityAt: daysAgo(40),
    ideasSubmitted: 1,
    ideasApproved: 0,
    projectsInvolved: 0,
  },
  {
    id: "user-007",
    organizationId: ORG_ID,
    fullName: "ريم فهد القرني",
    email: "reem.alqarni@hrsd.gov.sa",
    role: "INTERNAL_INNOVATOR",
    jobTitle: "أخصائية تطوير مؤسسي",
    department: "إدارة التطوير المؤسسي",
    status: "ACTIVE",
    createdAt: daysAgo(90),
    lastActivityAt: daysAgo(0),
    ideasSubmitted: 2,
    ideasApproved: 1,
    projectsInvolved: 1,
  },
  {
    id: "user-008",
    organizationId: ORG_ID,
    fullName: "تركي عبدالعزيز آل سعود",
    email: "turki.alsaud.ext@partner.com",
    role: "EXTERNAL_INNOVATOR",
    jobTitle: "مستشار مستقل",
    status: "ACTIVE",
    createdAt: daysAgo(60),
    lastActivityAt: daysAgo(3),
    ideasSubmitted: 1,
    ideasApproved: 0,
    projectsInvolved: 0,
  },
  {
    id: "user-009",
    organizationId: ORG_ID,
    fullName: "لينا محمد العنزي",
    email: "lina.alanzi@hrsd.gov.sa",
    role: "INTERNAL_INNOVATOR",
    jobTitle: "أخصائية موارد بشرية",
    department: "إدارة الموارد البشرية",
    status: "PENDING_ACTIVATION" as const,
    createdAt: daysAgo(2),
    projectsInvolved: 0,
  },
];

// ----------------------------------------------------------------------------
// Categories & Strategic Goals
// ----------------------------------------------------------------------------

export const strategicGoals: StrategicGoal[] = [
  {
    id: "goal-1",
    organizationId: ORG_ID,
    name: "تحسين تجربة المستفيدين الرقمية",
    description: "رفع مستوى رضا المستفيدين من خدمات الجهة الرقمية عبر جميع القنوات.",
    status: "ACTIVE",
    createdAt: daysAgo(400),
    linkedIdeasCount: 5,
  },
  {
    id: "goal-2",
    organizationId: ORG_ID,
    name: "الكفاءة التشغيلية الداخلية",
    description: "تقليل زمن ومعالجة الإجراءات الداخلية وأتمتة العمليات المتكررة.",
    status: "ACTIVE",
    createdAt: daysAgo(400),
    linkedIdeasCount: 4,
  },
  {
    id: "goal-3",
    organizationId: ORG_ID,
    name: "تمكين سوق العمل الوطني",
    description: "دعم برامج التوطين وتأهيل الكوادر الوطنية لسوق العمل.",
    status: "ACTIVE",
    createdAt: daysAgo(380),
    linkedIdeasCount: 2,
  },
  {
    id: "goal-4",
    organizationId: ORG_ID,
    name: "الاستدامة والمسؤولية المجتمعية",
    description: "مبادرات تعزز الأثر المجتمعي والاستدامة البيئية في منشآت الجهة.",
    status: "ARCHIVED",
    createdAt: daysAgo(400),
    linkedIdeasCount: 1,
  },
];

export const categories: IdeaCategory[] = [
  {
    id: "cat-1",
    organizationId: ORG_ID,
    name: "التحول الرقمي",
    description: "أفكار متعلقة بأتمتة الخدمات وتطوير المنصات الرقمية.",
    status: "ACTIVE",
    relatedIdeasCount: 6,
    strategicGoalId: "goal-1",
    createdAt: daysAgo(400),
  },
  {
    id: "cat-2",
    organizationId: ORG_ID,
    name: "تطوير الخدمات",
    description: "تحسين مسارات وإجراءات تقديم الخدمات للمستفيدين.",
    status: "ACTIVE",
    relatedIdeasCount: 4,
    strategicGoalId: "goal-1",
    createdAt: daysAgo(400),
  },
  {
    id: "cat-3",
    organizationId: ORG_ID,
    name: "الكفاءة التشغيلية",
    description: "أفكار لتقليل الهدر وتحسين الإجراءات الداخلية.",
    status: "ACTIVE",
    relatedIdeasCount: 3,
    strategicGoalId: "goal-2",
    createdAt: daysAgo(390),
  },
  {
    id: "cat-4",
    organizationId: ORG_ID,
    name: "تمكين الموظفين",
    description: "مبادرات تطوير الكوادر البشرية وبيئة العمل.",
    status: "ACTIVE",
    relatedIdeasCount: 2,
    createdAt: daysAgo(300),
  },
  {
    id: "cat-5",
    organizationId: ORG_ID,
    name: "الاستدامة",
    description: "أفكار بيئية ومجتمعية.",
    status: "INACTIVE",
    relatedIdeasCount: 1,
    strategicGoalId: "goal-4",
    createdAt: daysAgo(300),
  },
];

// ----------------------------------------------------------------------------
// Ideas — spread across the full lifecycle
// ----------------------------------------------------------------------------

interface IdeaSeed {
  id: string;
  title: string;
  description: string;
  problemStatement: string;
  proposedSolution: string;
  expectedImpact: string;
  categoryId: string;
  strategicGoalIds: string[];
  submitterId: string;
  submitterType: "INTERNAL" | "EXTERNAL";
  status: IdeaStatus;
  submittedDaysAgo: number;
  updatedDaysAgo: number;
}

const ideaSeeds: IdeaSeed[] = [
  {
    id: "idea-101",
    title: "مساعد ذكي للرد على استفسارات المستفيدين الشائعة",
    description: "تطوير مساعد داخل بوابة الخدمات الرقمية للإجابة الفورية عن الاستفسارات المتكررة.",
    problemStatement: "ارتفاع عدد التذاكر المتكررة ذات الاستفسارات البسيطة لدى مركز الاتصال.",
    proposedSolution: "بناء قاعدة أسئلة شائعة تفاعلية مرتبطة بمحرك بحث ذكي داخل البوابة.",
    expectedImpact: "خفض حجم التذاكر المتكررة بنسبة تقديرية 30% خلال ستة أشهر.",
    categoryId: "cat-1",
    strategicGoalIds: ["goal-1"],
    submitterId: "user-005",
    submitterType: "INTERNAL",
    status: "PENDING_DECISION",
    submittedDaysAgo: 22,
    updatedDaysAgo: 2,
  },
  {
    id: "idea-102",
    title: "لوحة متابعة موحدة لطلبات الدعم الفني الداخلي",
    description: "لوحة تجمع طلبات الدعم الفني من جميع الإدارات في واجهة واحدة مع تصنيف الأولوية.",
    problemStatement: "تشتت طلبات الدعم بين البريد والاتصال المباشر دون تتبع مركزي.",
    proposedSolution: "إنشاء نظام تذاكر داخلي بسيط مرتبط بالبريد المؤسسي.",
    expectedImpact: "تحسين زمن الاستجابة لطلبات الدعم الفني بنسبة 40%.",
    categoryId: "cat-3",
    strategicGoalIds: ["goal-2"],
    submitterId: "user-004",
    submitterType: "INTERNAL",
    status: "PENDING_DECISION",
    submittedDaysAgo: 18,
    updatedDaysAgo: 1,
  },
  {
    id: "idea-103",
    title: "برنامج تأهيل الكفاءات الوطنية عن بُعد",
    description: "منصة تدريب عن بُعد للمرشحين لبرامج التوطين قبل الالتحاق بالعمل.",
    problemStatement: "ضعف جاهزية بعض المرشحين الوطنيين لمتطلبات سوق العمل الفعلية.",
    proposedSolution: "تصميم مسارات تدريبية إلكترونية قصيرة مرتبطة بشهادات إتمام.",
    expectedImpact: "رفع نسبة نجاح التوظيف الأولي للمرشحين المدربين.",
    categoryId: "cat-4",
    strategicGoalIds: ["goal-3"],
    submitterId: "user-007",
    submitterType: "INTERNAL",
    status: "APPROVED",
    submittedDaysAgo: 55,
    updatedDaysAgo: 12,
  },
  {
    id: "idea-104",
    title: "أرشفة إلكترونية للمعاملات الورقية القديمة",
    description: "رقمنة الأرشيف الورقي القديم وربطه بنظام إدارة الوثائق الحالي.",
    problemStatement: "تكدّس الأرشيف الورقي وصعوبة استرجاع المعاملات القديمة.",
    proposedSolution: "مسح ضوئي مجدول مع فهرسة آلية عبر تقنية التعرف الضوئي.",
    expectedImpact: "خفض زمن استرجاع المعاملة من أيام إلى دقائق.",
    categoryId: "cat-3",
    strategicGoalIds: ["goal-2"],
    submitterId: "user-005",
    submitterType: "INTERNAL",
    status: "APPROVED",
    submittedDaysAgo: 70,
    updatedDaysAgo: 20,
  },
  {
    id: "idea-105",
    title: "نظام تقييم رضا فوري بعد كل معاملة",
    description: "استبيان قصير فوري يظهر بعد إغلاق كل معاملة رقمية.",
    problemStatement: "غياب مؤشر لحظي لرضا المستفيدين بعد إنجاز المعاملات.",
    proposedSolution: "نافذة تقييم من 3 أسئلة مع تحليل تلقائي للنتائج شهريًا.",
    expectedImpact: "توفر بيانات رضا لحظية تدعم اتخاذ القرار التشغيلي.",
    categoryId: "cat-2",
    strategicGoalIds: ["goal-1"],
    submitterId: "user-004",
    submitterType: "INTERNAL",
    status: "RECOMMENDATION_SUBMITTED",
    submittedDaysAgo: 15,
    updatedDaysAgo: 1,
  },
  {
    id: "idea-106",
    title: "حزمة حوافز داخلية لمقترحي الأفكار المعتمدة",
    description: "برنامج تقدير سنوي لأصحاب الأفكار التي تحولت إلى مشاريع منفذة.",
    problemStatement: "ضعف حافز الموظفين على تقديم أفكار جديدة بشكل مستمر.",
    proposedSolution: "نظام نقاط تراكمية يقابلها تقدير معنوي ومادي بسيط سنويًا.",
    expectedImpact: "زيادة عدد الأفكار المقدمة سنويًا بنسبة 25%.",
    categoryId: "cat-4",
    strategicGoalIds: ["goal-2"],
    submitterId: "user-007",
    submitterType: "INTERNAL",
    status: "UNDER_EVALUATION",
    submittedDaysAgo: 10,
    updatedDaysAgo: 3,
  },
  {
    id: "idea-107",
    title: "تكامل نظام إدارة الإجازات مع التقويم المؤسسي",
    description: "ربط طلبات الإجازة المعتمدة تلقائيًا بتقويم الفريق المؤسسي.",
    problemStatement: "عدم وضوح جدولة الفريق بسبب انفصال نظام الإجازات عن التقويم.",
    proposedSolution: "تكامل عبر واجهة برمجية بسيطة بين النظامين الحاليين.",
    expectedImpact: "تقليل التعارض في جدولة الاجتماعات والمهام.",
    categoryId: "cat-3",
    strategicGoalIds: ["goal-2"],
    submitterId: "user-009",
    submitterType: "INTERNAL",
    status: "UNDER_EVALUATION",
    submittedDaysAgo: 8,
    updatedDaysAgo: 2,
  },
  {
    id: "idea-108",
    title: "استشارة خارجية لتصميم رحلة المستفيد الرقمية",
    description: "مقترح مقدم من مستشار خارجي لإعادة تصميم رحلة المستفيد بالكامل.",
    problemStatement: "تشتت نقاط التماس بين المستفيد والجهة عبر قنوات غير متسقة.",
    proposedSolution: "دراسة شاملة لرحلة المستفيد مع مخرجات تصميم موحدة.",
    expectedImpact: "تجربة مستفيد متسقة عبر جميع القنوات خلال عام.",
    categoryId: "cat-2",
    strategicGoalIds: ["goal-1"],
    submitterId: "user-008",
    submitterType: "EXTERNAL",
    status: "NEEDS_INFORMATION",
    submittedDaysAgo: 6,
    updatedDaysAgo: 1,
  },
  {
    id: "idea-109",
    title: "دليل استرشادي لتوحيد قوالب المراسلات الرسمية",
    description: "توحيد قوالب المراسلات بين الإدارات لتقليل التباين وتسريع الاعتماد.",
    problemStatement: "تعدد قوالب المراسلات يسبب تأخيرًا في الاعتماد والمراجعة.",
    proposedSolution: "دليل موحد مع قوالب جاهزة داخل نظام إدارة الوثائق.",
    expectedImpact: "تسريع دورة اعتماد المراسلات بنسبة 20%.",
    categoryId: "cat-3",
    strategicGoalIds: [],
    submitterId: "user-006",
    submitterType: "INTERNAL",
    status: "UNDER_REVIEW",
    submittedDaysAgo: 5,
    updatedDaysAgo: 4,
  },
  {
    id: "idea-110",
    title: "برنامج تدوير وظيفي داخلي للكفاءات",
    description: "مسار تدوير وظيفي اختياري بين الإدارات لتنمية الكفاءات الداخلية.",
    problemStatement: "محدودية فرص التطوير الأفقي للموظفين ذوي الأداء المتميز.",
    proposedSolution: "برنامج تدوير نصف سنوي بمعايير أهلية واضحة.",
    expectedImpact: "رفع معدل الاحتفاظ بالكفاءات الداخلية.",
    categoryId: "cat-4",
    strategicGoalIds: ["goal-2"],
    submitterId: "user-004",
    submitterType: "INTERNAL",
    status: "SUBMITTED",
    submittedDaysAgo: 3,
    updatedDaysAgo: 3,
  },
  {
    id: "idea-111",
    title: "مبادرة تقليل استهلاك الورق في المراسلات",
    description: "التحول الكامل للمراسلات الداخلية إلى نظام إلكتروني بلا ورق.",
    problemStatement: "استمرار الاعتماد على المراسلات الورقية في بعض الإدارات.",
    proposedSolution: "خطة تحول تدريجي مع حوافز للإدارات الملتزمة.",
    expectedImpact: "خفض استهلاك الورق بنسبة 60% خلال عام.",
    categoryId: "cat-5",
    strategicGoalIds: ["goal-4"],
    submitterId: "user-007",
    submitterType: "INTERNAL",
    status: "DEFERRED",
    submittedDaysAgo: 95,
    updatedDaysAgo: 30,
  },
  {
    id: "idea-112",
    title: "بوابة موحدة لطلبات التدريب الخارجي",
    description: "بوابة إلكترونية لتقديم ومتابعة طلبات الابتعاث والتدريب الخارجي.",
    problemStatement: "بطء إجراءات طلبات التدريب الخارجي الورقية الحالية.",
    proposedSolution: "نموذج رقمي موحد مع مسار اعتماد متعدد المستويات.",
    expectedImpact: "تقليل زمن معالجة الطلب من 15 يومًا إلى 4 أيام.",
    categoryId: "cat-1",
    strategicGoalIds: ["goal-2"],
    submitterId: "user-005",
    submitterType: "INTERNAL",
    status: "RETURNED_FOR_REVIEW",
    submittedDaysAgo: 40,
    updatedDaysAgo: 9,
  },
  {
    id: "idea-113",
    title: "مقترح شراكة مجتمعية لدعم أصحاب الهمم في التوظيف",
    description: "برنامج شراكة مع جهات مجتمعية لتوظيف أصحاب الهمم.",
    problemStatement: "انخفاض معدل توظيف أصحاب الهمم مقارنة بالمستهدف الوطني.",
    proposedSolution: "شراكات تدريب وتأهيل موجهة مع حوافز لمنشآت التوظيف.",
    expectedImpact: "رفع معدل توظيف أصحاب الهمم بنسبة 10%.",
    categoryId: "cat-4",
    strategicGoalIds: ["goal-3"],
    submitterId: "user-008",
    submitterType: "EXTERNAL",
    status: "NOT_PURSUED",
    submittedDaysAgo: 110,
    updatedDaysAgo: 60,
  },
  {
    id: "idea-114",
    title: "نظام حجز مواعيد ذكي لمراكز الخدمة الحضورية",
    description: "حجز إلكتروني ذكي يوزع المواعيد حسب الحمل التشغيلي لكل مركز.",
    problemStatement: "ازدحام غير متوازن بين مراكز الخدمة في أوقات الذروة.",
    proposedSolution: "خوارزمية توزيع مواعيد تعتمد على بيانات الحمل التاريخية.",
    expectedImpact: "خفض متوسط وقت الانتظار بنسبة 35%.",
    categoryId: "cat-2",
    strategicGoalIds: ["goal-1"],
    submitterId: "user-009",
    submitterType: "INTERNAL",
    status: "WITHDRAWN",
    submittedDaysAgo: 45,
    updatedDaysAgo: 25,
  },
  {
    id: "idea-115",
    title: "تحديث واجهة التطبيق الجوال لخدمات المستفيدين",
    description: "إعادة تصميم واجهة التطبيق لتحسين سهولة الاستخدام وإتاحة الوصول.",
    problemStatement: "شكاوى متكررة حول صعوبة التنقل داخل التطبيق الحالي.",
    proposedSolution: "إعادة تصميم شاملة وفق معايير إمكانية الوصول WCAG.",
    expectedImpact: "رفع تقييم التطبيق في المتاجر إلى 4.5 نجوم.",
    categoryId: "cat-1",
    strategicGoalIds: ["goal-1"],
    submitterId: "user-005",
    submitterType: "INTERNAL",
    status: "DRAFT",
    submittedDaysAgo: 1,
    updatedDaysAgo: 1,
  },
];

export const ideas: Idea[] = ideaSeeds.map((s) => ({
  id: s.id,
  organizationId: ORG_ID,
  title: s.title,
  description: s.description,
  problemStatement: s.problemStatement,
  proposedSolution: s.proposedSolution,
  expectedImpact: s.expectedImpact,
  categoryId: s.categoryId,
  strategicGoalIds: s.strategicGoalIds,
  submitterId: s.submitterId,
  submitterType: s.submitterType,
  status: s.status,
  submittedAt: daysAgo(s.submittedDaysAgo),
  updatedAt: daysAgo(s.updatedDaysAgo),
  attachments:
    s.status === "DRAFT"
      ? []
      : [
          {
            id: `${s.id}-att-1`,
            fileName: "بطاقة_الفكرة.pdf",
            fileType: "pdf",
            sizeKb: 342,
            uploadedAt: daysAgo(s.submittedDaysAgo),
            uploadedBy: s.submitterId,
          },
        ],
  withdrawalReason:
    s.status === "WITHDRAWN" ? "تعارض الفكرة مع مبادرة مماثلة قيد التنفيذ حاليًا." : undefined,
}));

const historyPath: Record<IdeaStatus, IdeaStatus[]> = {
  DRAFT: ["DRAFT"],
  SUBMITTED: ["DRAFT", "SUBMITTED"],
  UNDER_REVIEW: ["DRAFT", "SUBMITTED", "UNDER_REVIEW"],
  NEEDS_INFORMATION: ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "NEEDS_INFORMATION"],
  UNDER_EVALUATION: ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "UNDER_EVALUATION"],
  RECOMMENDATION_SUBMITTED: [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "UNDER_EVALUATION",
    "RECOMMENDATION_SUBMITTED",
  ],
  PENDING_DECISION: [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "UNDER_EVALUATION",
    "RECOMMENDATION_SUBMITTED",
    "PENDING_DECISION",
  ],
  APPROVED: [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "UNDER_EVALUATION",
    "RECOMMENDATION_SUBMITTED",
    "PENDING_DECISION",
    "APPROVED",
  ],
  RETURNED_FOR_REVIEW: [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "UNDER_EVALUATION",
    "RECOMMENDATION_SUBMITTED",
    "PENDING_DECISION",
    "RETURNED_FOR_REVIEW",
  ],
  DEFERRED: [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "UNDER_EVALUATION",
    "RECOMMENDATION_SUBMITTED",
    "PENDING_DECISION",
    "DEFERRED",
  ],
  NOT_PURSUED: [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "UNDER_EVALUATION",
    "RECOMMENDATION_SUBMITTED",
    "PENDING_DECISION",
    "NOT_PURSUED",
  ],
  WITHDRAWN: ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "WITHDRAWN"],
};

export const ideaStatusHistory: IdeaStatusHistory[] = ideas.flatMap((idea) => {
  const path = historyPath[idea.status];
  const totalSpan = Math.max(
    1,
    Math.round(
      (new Date(idea.updatedAt).getTime() - new Date(idea.submittedAt).getTime()) / 86400000
    ) || 1
  );
  return path.map((status, i) => ({
    id: `${idea.id}-hist-${i}`,
    ideaId: idea.id,
    fromStatus: i === 0 ? null : path[i - 1],
    toStatus: status,
    changedAt: new Date(
      new Date(idea.submittedAt).getTime() +
        (i * totalSpan * 86400000) / Math.max(path.length - 1, 1)
    ).toISOString(),
    changedBy: i === 0 ? idea.submitterId : "user-002",
    note:
      status === "NEEDS_INFORMATION"
        ? "طلب أخصائي الابتكار توضيح الأثر التشغيلي المتوقع."
        : status === "RETURNED_FOR_REVIEW"
          ? "أُعيدت الفكرة لمراجعة النطاق قبل اتخاذ القرار النهائي."
          : undefined,
  }));
});

// ----------------------------------------------------------------------------
// Evaluations, Recommendations, Decisions
// ----------------------------------------------------------------------------

const evaluatedStatuses: IdeaStatus[] = [
  "UNDER_EVALUATION",
  "RECOMMENDATION_SUBMITTED",
  "PENDING_DECISION",
  "APPROVED",
  "RETURNED_FOR_REVIEW",
  "DEFERRED",
  "NOT_PURSUED",
];

export const evaluations: Evaluation[] = ideas
  .filter((i) => evaluatedStatuses.includes(i.status))
  .map((i, idx) => ({
    id: `eval-${i.id}`,
    ideaId: i.id,
    evaluatorId: idx % 2 === 0 ? "user-002" : "user-003",
    strategicAlignmentScore: 3 + (idx % 3),
    feasibilityScore: 2 + (idx % 4),
    resourceReadinessScore: 3 + ((idx + 1) % 3),
    notes:
      "تمت مراجعة مواءمة الفكرة مع أهداف الجهة، ووضوحها التنفيذي، ومدى توفر الموارد اللازمة للتنفيذ. الفكرة قابلة للتطبيق ضمن الإمكانات الحالية مع بعض الملاحظات التشغيلية.",
    attachments: [
      {
        id: `${i.id}-eval-att`,
        fileName: "نموذج_التقييم.pdf",
        fileType: "pdf",
        sizeKb: 210,
        uploadedAt: i.updatedAt,
        uploadedBy: idx % 2 === 0 ? "user-002" : "user-003",
      },
    ],
    submittedAt: i.updatedAt,
  }));

const recommendationTypeForStatus: Partial<Record<IdeaStatus, Recommendation["recommendationType"]>> = {
  RECOMMENDATION_SUBMITTED: "APPROVE",
  PENDING_DECISION: "APPROVE",
  APPROVED: "APPROVE",
  RETURNED_FOR_REVIEW: "RETURN_FOR_REVIEW",
  DEFERRED: "DEFER",
  NOT_PURSUED: "NOT_PURSUE",
};

export const recommendations: Recommendation[] = ideas
  .filter((i) => recommendationTypeForStatus[i.status])
  .map((i) => ({
    id: `rec-${i.id}`,
    ideaId: i.id,
    evaluationId: `eval-${i.id}`,
    recommendationType: recommendationTypeForStatus[i.status]!,
    summary:
      "بناءً على نتائج التقييم، توصي إدارة الابتكار بمتابعة الإجراء المقترح مع مراعاة الملاحظات الواردة في نموذج التقييم.",
    submittedBy: "user-002",
    submittedAt: i.updatedAt,
  }));

const decisionTypeForStatus: Partial<Record<IdeaStatus, Decision["decisionType"]>> = {
  APPROVED: "APPROVE",
  RETURNED_FOR_REVIEW: "RETURN_FOR_REVIEW",
  DEFERRED: "DEFER",
  NOT_PURSUED: "NOT_PURSUE",
};

export const decisions: Decision[] = ideas
  .filter((i) => decisionTypeForStatus[i.status])
  .map((i) => ({
    id: `dec-${i.id}`,
    ideaId: i.id,
    recommendationId: `rec-${i.id}`,
    decisionType: decisionTypeForStatus[i.status]!,
    reason:
      decisionTypeForStatus[i.status] === "APPROVE"
        ? "الفكرة متوافقة مع الأهداف الاستراتيجية وتتوفر لها الموارد اللازمة للتنفيذ."
        : decisionTypeForStatus[i.status] === "RETURN_FOR_REVIEW"
          ? "يتطلب المقترح إعادة صياغة نطاق العمل قبل اتخاذ قرار نهائي بشأنه."
          : decisionTypeForStatus[i.status] === "DEFER"
            ? "تأجيل القرار لحين توفر الموازنة التشغيلية في الربع القادم."
            : "لا يتوافق المقترح حاليًا مع أولويات الجهة التشغيلية.",
    decidedBy: currentUser.id,
    decidedAt: i.updatedAt,
  }));

// ----------------------------------------------------------------------------
// Projects
// ----------------------------------------------------------------------------

export const projects: Project[] = [
  {
    id: "proj-1",
    organizationId: ORG_ID,
    ideaId: "idea-103",
    name: "برنامج تأهيل الكفاءات الوطنية عن بُعد",
    description: "منصة تدريب إلكترونية لتأهيل المرشحين الوطنيين قبل الالتحاق الفعلي بالعمل.",
    ownerId: "user-007",
    status: "IN_PROGRESS",
    progress: 62,
    startDate: daysAgo(45),
    expectedCompletionDate: daysAgo(-60),
    createdAt: daysAgo(50),
    updatedAt: daysAgo(2),
  },
  {
    id: "proj-2",
    organizationId: ORG_ID,
    ideaId: "idea-104",
    name: "رقمنة الأرشيف المؤسسي القديم",
    description: "مسح وفهرسة الأرشيف الورقي القديم وربطه بنظام إدارة الوثائق.",
    ownerId: "user-005",
    status: "ON_HOLD",
    progress: 30,
    startDate: daysAgo(60),
    expectedCompletionDate: daysAgo(-90),
    createdAt: daysAgo(65),
    updatedAt: daysAgo(10),
  },
  {
    id: "proj-3",
    organizationId: ORG_ID,
    ideaId: "idea-111",
    name: "مبادرة الجهة الخالية من الورق",
    description: "خطة تحول تدريجي للمراسلات الداخلية إلى نظام إلكتروني بالكامل.",
    ownerId: "user-004",
    status: "COMPLETED",
    progress: 100,
    startDate: daysAgo(200),
    expectedCompletionDate: daysAgo(20),
    actualCompletionDate: daysAgo(18),
    createdAt: daysAgo(210),
    updatedAt: daysAgo(18),
  },
  {
    id: "proj-4",
    organizationId: ORG_ID,
    ideaId: "idea-103",
    name: "تجهيز البنية التقنية لمنصة التدريب",
    description: "توفير البنية السحابية والتكامل الأولي مع نظام الهوية الرقمية.",
    ownerId: "user-005",
    status: "DEFINE_TIMELINE",
    progress: 15,
    startDate: daysAgo(10),
    expectedCompletionDate: daysAgo(-120),
    createdAt: daysAgo(12),
    updatedAt: daysAgo(4),
  },
];

export const projectMembers: ProjectMember[] = [
  { id: "pm-1", projectId: "proj-1", userId: "user-007", roleInProject: "مالك المشروع", addedAt: daysAgo(50) },
  { id: "pm-2", projectId: "proj-1", userId: "user-003", roleInProject: "مقيّم متابع", addedAt: daysAgo(48) },
  { id: "pm-3", projectId: "proj-1", userId: "user-005", roleInProject: "الدعم التقني", addedAt: daysAgo(45) },
  { id: "pm-4", projectId: "proj-2", userId: "user-005", roleInProject: "مالك المشروع", addedAt: daysAgo(65) },
  { id: "pm-5", projectId: "proj-3", userId: "user-004", roleInProject: "مالك المشروع", addedAt: daysAgo(210) },
  { id: "pm-6", projectId: "proj-3", userId: "user-009", roleInProject: "منسق تنفيذ", addedAt: daysAgo(205) },
  { id: "pm-7", projectId: "proj-4", userId: "user-005", roleInProject: "مالك المشروع", addedAt: daysAgo(12) },
];

export const projectRequirements: ProjectRequirement[] = [
  { id: "pr-1", projectId: "proj-1", title: "توفير منصة استضافة للمحتوى التدريبي", description: "بيئة سحابية آمنة لاستضافة الدروس والفيديوهات.", status: "DONE" },
  { id: "pr-2", projectId: "proj-1", title: "تكامل مع نظام الهوية الوطنية الرقمية", description: "التحقق من هوية المتدربين عبر النفاذ الوطني.", status: "IN_PROGRESS", dueDate: daysAgo(-15) },
  { id: "pr-3", projectId: "proj-1", title: "إعداد شهادات إتمام إلكترونية", description: "قالب شهادة موثّق يصدر تلقائيًا بعد إتمام المسار.", status: "PENDING", dueDate: daysAgo(-30) },
  { id: "pr-4", projectId: "proj-2", title: "توفير أجهزة مسح ضوئي عالية السرعة", description: "شراء أو استئجار معدات مسح تناسب حجم الأرشيف.", status: "DONE" },
  { id: "pr-5", projectId: "proj-2", title: "فريق فهرسة مؤقت", description: "تكليف فريق لإدخال البيانات الوصفية للوثائق.", status: "PENDING", dueDate: daysAgo(-45) },
];

export const projectUpdates: ProjectUpdate[] = [
  { id: "pu-1", projectId: "proj-1", authorId: "user-007", updateType: "MILESTONE", content: "تم إطلاق النسخة التجريبية من المنصة لمجموعة مستخدمين محدودة.", createdAt: daysAgo(5) },
  { id: "pu-2", projectId: "proj-1", authorId: "user-005", updateType: "STATUS_CHANGE", content: "انتقل المشروع إلى مرحلة قيد التنفيذ بعد اعتماد خطة العمل.", createdAt: daysAgo(30) },
  { id: "pu-3", projectId: "proj-2", authorId: "user-005", updateType: "NOTE", content: "تعليق مؤقت للمشروع بانتظار توفر ميزانية معدات المسح الإضافية.", createdAt: daysAgo(10) },
  { id: "pu-4", projectId: "proj-3", authorId: "user-004", updateType: "STATUS_CHANGE", content: "تم إغلاق المشروع بنجاح بعد تحقيق نسبة إنجاز 100%.", createdAt: daysAgo(18) },
  { id: "pu-5", projectId: "proj-4", authorId: "user-005", updateType: "TIMELINE_CHANGE", content: "تحديث الجدول الزمني لمراعاة زمن التكامل مع نظام النفاذ الوطني.", createdAt: daysAgo(4) },
];

// ----------------------------------------------------------------------------
// Notifications
// ----------------------------------------------------------------------------

export const notifications: Notification[] = [
  { id: "notif-1", organizationId: ORG_ID, recipientId: currentUser.id, title: "توصية جديدة بانتظار القرار", message: "رفع أخصائي الابتكار توصية بشأن فكرة \"نظام تقييم رضا فوري بعد كل معاملة\".", entityType: "IDEA", entityId: "idea-105", isRead: false, createdAt: daysAgo(0) },
  { id: "notif-2", organizationId: ORG_ID, recipientId: currentUser.id, title: "فكرتان بانتظار قرار الجهة", message: "يوجد فكرتان تجاوزتا 15 يومًا في انتظار اتخاذ القرار.", entityType: "IDEA", entityId: "idea-101", isRead: false, createdAt: daysAgo(0) },
  { id: "notif-3", organizationId: ORG_ID, recipientId: currentUser.id, title: "تحديث حالة مشروع", message: "تم تعليق مشروع \"رقمنة الأرشيف المؤسسي القديم\" مؤقتًا.", entityType: "PROJECT", entityId: "proj-2", isRead: false, createdAt: daysAgo(1) },
  { id: "notif-4", organizationId: ORG_ID, recipientId: currentUser.id, title: "مستخدم جديد بانتظار التفعيل", message: "أضيف حساب \"لينا محمد العنزي\" وينتظر تفعيل الدعوة.", entityType: "USER", entityId: "user-009", isRead: true, createdAt: daysAgo(2) },
  { id: "notif-5", organizationId: ORG_ID, recipientId: currentUser.id, title: "تحديث إعدادات الجهة", message: "تم تعديل مسار سير عمل اعتماد الأفكار من قبلك.", entityType: "ORGANIZATION", entityId: ORG_ID, isRead: true, createdAt: daysAgo(3) },
  { id: "notif-6", organizationId: ORG_ID, recipientId: currentUser.id, title: "اكتمال مشروع", message: "تم إغلاق مشروع \"مبادرة الجهة الخالية من الورق\" بنجاح.", entityType: "PROJECT", entityId: "proj-3", isRead: true, createdAt: daysAgo(18) },
  { id: "notif-7", organizationId: ORG_ID, recipientId: currentUser.id, title: "فكرة جديدة مُقدَّمة", message: "قدّم خالد سعد المطيري فكرة جديدة: \"برنامج تدوير وظيفي داخلي للكفاءات\".", entityType: "IDEA", entityId: "idea-110", isRead: true, createdAt: daysAgo(3) },
];

// ----------------------------------------------------------------------------
// Audit Logs
// ----------------------------------------------------------------------------

export const auditLogs: AuditLog[] = [
  { id: "log-1", organizationId: ORG_ID, timestamp: daysAgo(0), userId: currentUser.id, userName: currentUser.fullName, action: "Idea Decision Made", actionAr: "اتخاذ قرار بشأن فكرة", entityType: "Idea", entityId: "idea-104", previousState: "PENDING_DECISION", newState: "APPROVED", ipAddress: "10.20.4.51", device: "Chrome · Windows" },
  { id: "log-2", organizationId: ORG_ID, timestamp: daysAgo(1), userId: currentUser.id, userName: currentUser.fullName, action: "Project Updated", actionAr: "تحديث حالة مشروع", entityType: "Project", entityId: "proj-2", previousState: "IN_PROGRESS", newState: "ON_HOLD", ipAddress: "10.20.4.51", device: "Chrome · Windows" },
  { id: "log-3", organizationId: ORG_ID, timestamp: daysAgo(2), userId: currentUser.id, userName: currentUser.fullName, action: "User Added", actionAr: "إضافة مستخدم جديد", entityType: "User", entityId: "user-009", newState: "PENDING_ACTIVATION", ipAddress: "10.20.4.51", device: "Chrome · Windows" },
  { id: "log-4", organizationId: ORG_ID, timestamp: daysAgo(3), userId: currentUser.id, userName: currentUser.fullName, action: "Organization Settings Changed", actionAr: "تعديل إعدادات الجهة", entityType: "Organization", entityId: ORG_ID, previousState: "defaultDecisionSlaDays=14", newState: "defaultDecisionSlaDays=10", ipAddress: "10.20.4.51", device: "Chrome · Windows" },
  { id: "log-5", organizationId: ORG_ID, timestamp: daysAgo(9), userId: "user-002", userName: "فيصل ماجد العتيبي", action: "Idea Returned for Review", actionAr: "إعادة فكرة للمراجعة", entityType: "Idea", entityId: "idea-112", previousState: "PENDING_DECISION", newState: "RETURNED_FOR_REVIEW", ipAddress: "10.20.6.12", device: "Safari · macOS" },
  { id: "log-6", organizationId: ORG_ID, timestamp: daysAgo(18), userId: "user-004", userName: "خالد سعد المطيري", action: "Project Archived", actionAr: "أرشفة مشروع", entityType: "Project", entityId: "proj-3", previousState: "COMPLETED", newState: "CLOSED", ipAddress: "10.20.7.44", device: "Edge · Windows" },
  { id: "log-7", organizationId: ORG_ID, timestamp: daysAgo(30), userId: currentUser.id, userName: currentUser.fullName, action: "Idea Deferred", actionAr: "تأجيل فكرة", entityType: "Idea", entityId: "idea-111", previousState: "PENDING_DECISION", newState: "DEFERRED", ipAddress: "10.20.4.51", device: "Chrome · Windows" },
  { id: "log-8", organizationId: ORG_ID, timestamp: daysAgo(40), userId: currentUser.id, userName: currentUser.fullName, action: "User Disabled", actionAr: "تعطيل حساب مستخدم", entityType: "User", entityId: "user-006", previousState: "ACTIVE", newState: "SUSPENDED", ipAddress: "10.20.4.51", device: "Chrome · Windows" },
  { id: "log-9", organizationId: ORG_ID, timestamp: daysAgo(60), userId: currentUser.id, userName: currentUser.fullName, action: "Role Changed", actionAr: "تغيير دور مستخدم", entityType: "User", entityId: "user-003", previousState: "INTERNAL_INNOVATOR", newState: "INNOVATION_SPECIALIST", ipAddress: "10.20.4.51", device: "Chrome · Windows" },
  { id: "log-10", organizationId: ORG_ID, timestamp: daysAgo(60), userId: currentUser.id, userName: currentUser.fullName, action: "Idea Not Pursued", actionAr: "قرار بعدم متابعة فكرة", entityType: "Idea", entityId: "idea-113", previousState: "PENDING_DECISION", newState: "NOT_PURSUED", ipAddress: "10.20.4.51", device: "Chrome · Windows" },
];

// ----------------------------------------------------------------------------
// Roles & Permissions matrix (PRD §7 — Organization Admin column)
// ----------------------------------------------------------------------------

function perm(id: string, area: Permission_["area"], action: string, actionAr: string, level: Permission_["level"], note?: string): Permission_ {
  return { id, area, action, actionAr, level, note };
}
type Permission_ = import("../types").Permission;

export const orgAdminPermissions: Permission_[] = [
  perm("p1", "AUTH", "Login / Logout", "تسجيل الدخول والخروج", "FULL"),
  perm("p2", "AUTH", "View / edit profile", "عرض وتعديل الملف الشخصي", "FULL"),
  perm("p3", "ORG", "View organization settings", "عرض إعدادات الجهة", "FULL"),
  perm("p4", "ORG", "Edit organization settings", "تعديل إعدادات الجهة", "FULL"),
  perm("p5", "ORG", "Manage workflows", "إدارة مسارات العمل", "FULL"),
  perm("p6", "ORG", "Manage categories", "إدارة التصنيفات", "LIMITED", "ضمن نطاق الجهة فقط"),
  perm("p7", "USER", "Add / edit / disable users", "إضافة وتعديل وتعطيل المستخدمين", "FULL"),
  perm("p8", "USER", "Assign roles & permissions", "تعيين الأدوار والصلاحيات", "FULL"),
  perm("p9", "USER", "View innovator profile & history", "عرض ملف المبتكر وسجل مساهماته", "FULL"),
  perm("p10", "IDEA", "View / search / filter ideas", "عرض والبحث والتصفية بين الأفكار", "FULL"),
  perm("p11", "IDEA", "View decision & notes history", "عرض سجل القرارات والمالحظات", "FULL"),
  perm("p12", "IDEA", "Withdraw idea", "سحب فكرة", "LIMITED", "وفق مسار الحوكمة المعتمد"),
  perm("p13", "EVAL", "View recommendations", "عرض التوصيات", "FULL"),
  perm("p14", "GOV", "Approve / return / defer / not pursue", "اعتماد / إعادة / تأجيل / عدم متابعة", "FULL"),
  perm("p15", "GOV", "Document decision reason", "توثيق سبب القرار", "FULL"),
  perm("p16", "GOV", "View operations & decision history", "عرض سجل العمليات والقرارات", "FULL"),
  perm("p17", "GOV", "Reopen deferred idea", "إعادة فتح فكرة مؤجلة", "LIMITED"),
  perm("p18", "PROJ", "Convert idea to project", "تحويل فكرة إلى مشروع", "FULL"),
  perm("p19", "PROJ", "Suggest stakeholders / initial plan", "اقتراح أطراف معنية وخطة أولية", "LIMITED"),
  perm("p20", "PROJ", "Update status / timeline / requirements", "تحديث الحالة والجدول والمتطلبات", "LIMITED"),
  perm("p21", "PROJ", "Close / archive project", "إغلاق أو أرشفة مشروع", "FULL"),
  perm("p22", "NOTIF", "Receive & open notifications", "استقبال وفتح الإشعارات", "FULL"),
  perm("p23", "NOTIF", "Manage notification templates", "إدارة قوالب الإشعارات", "LIMITED"),
  perm("p24", "REPORT", "View dashboards & KPIs", "عرض لوحات المعلومات والمؤشرات", "FULL"),
  perm("p25", "REPORT", "Filter & export reports", "تصفية وتصدير التقارير", "FULL"),
  perm("p26", "REPORT", "View innovator statistics", "عرض إحصائيات المبتكرين", "FULL"),
];

export const roles: Role[] = [
  {
    id: "role-org-admin",
    name: "Organization Admin",
    nameAr: "مسؤول الجهة",
    description: "الإشراف الكامل على مستخدمي الجهة وإعداداتها ودورة حياة الابتكار واتخاذ القرارات.",
    isSystem: true,
    userCount: 1,
    permissions: orgAdminPermissions,
  },
  {
    id: "role-specialist",
    name: "Innovation Specialist",
    nameAr: "أخصائي الابتكار",
    description: "مراجعة الأفكار وتقييمها ورفع التوصيات، دون صلاحية اتخاذ القرار النهائي.",
    isSystem: true,
    userCount: 2,
    permissions: orgAdminPermissions.map((p) => ({
      ...p,
      level:
        p.area === "GOV"
          ? "NONE"
          : p.area === "EVAL"
            ? "FULL"
            : p.level === "FULL" && (p.area === "USER" || p.area === "ORG")
              ? "NONE"
              : p.level,
    })),
  },
  {
    id: "role-internal-innovator",
    name: "Internal Innovator",
    nameAr: "مبتكر داخلي",
    description: "تقديم الأفكار ومتابعة حالتها والمشاركة في المشاريع الناتجة عنها.",
    isSystem: true,
    userCount: 5,
    permissions: orgAdminPermissions.map((p) => ({
      ...p,
      level: ["IDEA", "NOTIF", "AUTH"].includes(p.area) ? "LIMITED" : "NONE",
    })),
  },
];

export const permissionAreaLabels: Record<Permission_["area"], string> = {
  AUTH: "المصادقة",
  ORG: "إدارة الجهة",
  USER: "إدارة المستخدمين",
  IDEA: "إدارة الأفكار",
  EVAL: "التقييم",
  GOV: "الحوكمة والاعتماد",
  PROJ: "إدارة المشاريع",
  NOTIF: "الإشعارات",
  REPORT: "التقارير والتحليلات",
};
