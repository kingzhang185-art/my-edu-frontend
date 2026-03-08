export interface CreateCoursePayload {
  topic: string;
  subject: string;
  grade: string;
  duration: number;
}

export interface CourseProjectResponse {
  id: string;
  topic: string;
  subject: string;
  grade: string;
  duration: number;
  stage: string;
  selected_option_id?: string | null;
}

export interface CourseListItemResponse {
  id: string;
  topic: string;
  grade: string;
  stage: string;
  updated_at: string;
}

export interface UpdateCoursePayload {
  topic?: string;
  subject?: string;
  grade?: string;
  duration?: number;
}

export interface ChatResponse {
  assistant_reply: string;
  next_question?: string;
}

export interface MessageItemResponse {
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface MessageListResponse {
  items: MessageItemResponse[];
}

export interface PlanOptionItemResponse {
  id: string;
  label: string;
}

export interface PlanOptionsResponse {
  items: PlanOptionItemResponse[];
}

export interface ConfirmPlanPayload {
  option_id: string;
}

export interface GenerateLessonPlanResponse {
  task_id: string;
}

export type TaskStatus = "pending" | "running" | "success" | "failed";

export interface TaskResponse {
  task_id: string;
  course_id: string;
  status: TaskStatus;
  progress_key: string;
}

export interface LessonPlanPayload {
  meta?: {
    topic?: string;
    subject?: string;
    grade?: string;
    duration?: number;
    segment?: string;
  };
  objectives?: string[];
  key_points?: string[];
  timeline?: Array<{ phase?: string; minutes?: number; regenerated?: boolean }>;
  teacher_script?: string[];
  board_plan?: string;
  exercises?: string[];
  difficulty?: string;
  quality_report?: {
    passed?: boolean;
    quality_score?: number;
    issues?: string[];
    fix_suggestions?: string[];
  };
}

export interface DeliverableResponse {
  course_id: string;
  lesson_plan: LessonPlanPayload;
}

export interface ExportResponse {
  export_id: string;
  download_url: string;
}
