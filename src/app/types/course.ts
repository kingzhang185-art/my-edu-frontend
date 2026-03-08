export type MessageType = "user" | "ai" | "options";

export interface PlanOption {
  id: string;
  title: string;
  description: string;
  features: string[];
}

export interface Message {
  id: number;
  type: MessageType;
  content: string;
  options?: PlanOption[];
  timestamp: Date;
}

export interface CourseInfo {
  grade: string;
  subject: string;
  duration: string;
  audience: string;
  objectives: string;
  keyPoints: string;
  difficulty: string;
  approach: string;
}

export type CourseStatus = "已完成" | "生成中" | "方案确认" | "澄清中";

export interface CourseItem {
  id: string;
  name: string;
  grade: string;
  status: CourseStatus;
  updatedAt: string;
}

export interface ContentModule {
  id: string;
  icon: "FileText" | "Presentation" | "ListChecks" | "Image" | "Video";
  title: string;
  description: string;
  status: "已生成" | "生成中" | "待生成";
}

export interface MaterialNeed {
  id: number;
  type: "图片" | "课堂卡片" | "视频脚本" | "讲义";
  count: number;
  usage: string;
  style: string;
  status: "待生成" | "生成中" | "已生成";
}

export interface Deliverable {
  id: string;
  label: string;
  checked: boolean;
}

export interface WorkspaceData {
  courseId: string;
  topic: string;
  currentStage: number;
  taskStatus: "idle" | "pending" | "success";
  courseInfo: CourseInfo;
  options: PlanOption[];
  selectedOptionId: string | null;
  messages: Message[];
  recentCourses: CourseItem[];
  deliverables: Deliverable[];
  materials: MaterialNeed[];
  generationSteps: string[];
}

export interface ResultData {
  courseId: string;
  courseName: string;
  generatedAt: string;
  grade: string;
  modules: ContentModule[];
  lessonPlanPreview: {
    title: string;
    objectives: string[];
    keyPoint: string;
    difficulty: string;
  };
}
