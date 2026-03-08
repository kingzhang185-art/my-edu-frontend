import type { PlanOptionItemResponse } from "../types/api";
import type { ContentModule, CourseInfo, CourseItem, Deliverable, MaterialNeed, Message, PlanOption, ResultData, WorkspaceData } from "../types/course";

let messageId = 100;

export const staticPlanOptions: PlanOption[] = [
  {
    id: "plan_a",
    title: "方案 A: 知识清晰型",
    description: "注重概念讲解和知识体系构建",
    features: ["系统化知识讲解", "清晰的板书设计", "充足的练习巩固"],
  },
  {
    id: "plan_b",
    title: "方案 B: 趣味互动型",
    description: "通过游戏和活动激发学习兴趣",
    features: ["互动游戏环节", "小组合作活动", "趣味实验演示"],
  },
  {
    id: "plan_c",
    title: "方案 C: 项目探究型",
    description: "引导学生自主探索和发现",
    features: ["问题驱动学习", "实践项目任务", "成果展示分享"],
  },
];

export const staticRecentCourses: CourseItem[] = [
  { id: "course_1", name: "植物的蒸腾作用", grade: "小学四年级", status: "已完成", updatedAt: "2 小时前" },
  { id: "course_2", name: "过去进行时复习课", grade: "初中二年级", status: "生成中", updatedAt: "1 天前" },
  { id: "course_3", name: "春天的花园", grade: "幼儿大班", status: "方案确认", updatedAt: "3 天前" },
];

export const staticCourseInfo: CourseInfo = {
  grade: "小学四年级",
  subject: "科学",
  duration: "40 分钟",
  audience: "10-11 岁学生，已学习植物基础知识",
  objectives: "理解蒸腾作用的概念、过程和意义",
  keyPoints: "蒸腾作用的原理和实验观察",
  difficulty: "蒸腾作用与植物生长的关系",
  approach: "待选择",
};

export const staticDeliverables: Deliverable[] = [
  { id: "lesson_plan", label: "教案", checked: true },
  { id: "ppt_outline", label: "PPT 大纲", checked: true },
  { id: "exercise", label: "练习题", checked: true },
  { id: "teacher_script", label: "教师讲稿", checked: false },
  { id: "blackboard", label: "板书设计", checked: false },
  { id: "activity_sheet", label: "课堂活动单", checked: false },
  { id: "parent_talk", label: "家长沟通话术", checked: false },
  { id: "promotion", label: "招生宣传文案", checked: false },
];

export const staticMaterials: MaterialNeed[] = [
  { id: 1, type: "图片", count: 5, usage: "知识点配图", style: "科学插画风格", status: "待生成" },
  { id: 2, type: "课堂卡片", count: 8, usage: "课堂活动道具", style: "卡通可爱", status: "待生成" },
  { id: 3, type: "视频脚本", count: 1, usage: "实验演示讲解", style: "3-5分钟", status: "待生成" },
];

export const staticModules: ContentModule[] = [
  { id: "module_1", icon: "FileText", title: "教案", description: "完整的教学设计方案", status: "已生成" },
  { id: "module_2", icon: "Presentation", title: "PPT 大纲", description: "课件结构与内容要点", status: "已生成" },
  { id: "module_3", icon: "ListChecks", title: "练习题", description: "课堂练习与课后作业", status: "已生成" },
  { id: "module_4", icon: "FileText", title: "板书设计", description: "板书布局与关键内容", status: "已生成" },
  { id: "module_5", icon: "Image", title: "图片素材", description: "5 张教学配图", status: "已生成" },
  { id: "module_6", icon: "Video", title: "视频脚本", description: "讲解视频文案", status: "已生成" },
];

function nextMessageId() {
  messageId += 1;
  return messageId;
}

export function createIntroMessages(topic: string): Message[] {
  return [
    {
      id: nextMessageId(),
      type: "ai",
      content: `您好！我看到您想创建关于"${topic}"的课程。让我先了解一些信息，以便为您设计最合适的教学方案。`,
      timestamp: new Date(),
    },
    {
      id: nextMessageId(),
      type: "ai",
      content:
        "请问：\n1. 这节课的学生是什么年龄段？\n2. 课程时长大概多久？\n3. 您希望侧重理论讲解还是实践活动？",
      timestamp: new Date(),
    },
  ];
}

export function createStaticWorkspaceData(courseId: string, topic: string): WorkspaceData {
  return {
    courseId,
    topic,
    currentStage: 0,
    taskStatus: "idle",
    courseInfo: { ...staticCourseInfo },
    options: staticPlanOptions.map((item) => ({ ...item })),
    selectedOptionId: null,
    messages: createIntroMessages(topic),
    recentCourses: staticRecentCourses.map((item) => ({ ...item })),
    deliverables: staticDeliverables.map((item) => ({ ...item })),
    materials: staticMaterials.map((item) => ({ ...item })),
    generationSteps: [],
  };
}

export function createStaticResultData(courseId: string, topic: string): ResultData {
  return {
    courseId,
    courseName: topic,
    generatedAt: "2026-03-08 18:00",
    grade: "小学四年级",
    modules: staticModules.map((item) => ({ ...item })),
    lessonPlanPreview: {
      title: `小学四年级科学《${topic}》`,
      objectives: [
        "理解植物蒸腾作用的概念和意义",
        "通过实验观察蒸腾作用的现象",
        "认识蒸腾作用对植物生长的重要性",
      ],
      keyPoint: "理解蒸腾作用的原理，掌握实验观察方法",
      difficulty: "理解蒸腾作用与植物水分吸收、运输的关系",
    },
  };
}

export function addClarificationMessages(messages: Message[]): Message[] {
  return [
    ...messages,
    {
      id: nextMessageId(),
      type: "ai",
      content: "好的，我理解了。基于您的需求，我为您设计了三个教学方案。每个方案都有不同的侧重点，您可以选择最适合的一个。",
      timestamp: new Date(),
    },
    {
      id: nextMessageId(),
      type: "options",
      content: "请选择一个方案",
      options: staticPlanOptions,
      timestamp: new Date(),
    },
  ];
}

export function selectedApproachTitle(optionId: string | null): string {
  if (!optionId) return "待选择";
  return staticPlanOptions.find((item) => item.id === optionId)?.title ?? "待选择";
}

export function defaultTopicByCourseId(courseId: string): string {
  const found = staticRecentCourses.find((item) => item.id === courseId);
  return found?.name ?? "植物的蒸腾作用";
}

const optionPreset: Record<string, { description: string; features: string[] }> = {
  探究式: {
    description: "通过提问和实验引导学生主动构建知识",
    features: ["问题驱动学习", "小组探究任务", "课堂复盘总结"],
  },
  讲练结合: {
    description: "讲解与练习穿插，快速巩固核心知识点",
    features: ["概念讲解清晰", "分层练习巩固", "课堂即时反馈"],
  },
  情境任务: {
    description: "用真实任务情境提升知识迁移能力",
    features: ["任务化学习流程", "角色化课堂互动", "成果展示复盘"],
  },
  游戏互动: {
    description: "用游戏化活动提升参与感与学习兴趣",
    features: ["游戏化环节", "节奏明快互动", "过程奖励反馈"],
  },
  绘本情境: {
    description: "借助绘本故事构建沉浸式课堂情境",
    features: ["绘本导入", "情境化表达", "角色扮演互动"],
  },
  操作探究: {
    description: "通过动手操作强化观察与表达能力",
    features: ["操作材料任务", "观察记录表达", "同伴协作分享"],
  },
};

export function mapPlanOptionsFromApi(items: PlanOptionItemResponse[]): PlanOption[] {
  return items.map((item, index) => {
    const preset = optionPreset[item.label] ?? {
      description: `围绕“${item.label}”组织课程流程`,
      features: ["学习目标拆解", "课堂互动推进", "阶段反馈复盘"],
    };
    return {
      id: item.id,
      title: `方案 ${String.fromCharCode(65 + index)}: ${item.label}`,
      description: preset.description,
      features: preset.features,
    };
  });
}
