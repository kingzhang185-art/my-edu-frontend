export type AppStep = "home" | "workspace" | "result";

export type PlanOption = {
  id: string;
  label: string;
};

export type LessonPlan = {
  timeline: Array<{ phase: string; minutes: number }>;
};

export type CourseUIState = {
  step: AppStep;
  courseId: string | null;
  topic: string;
  options: PlanOption[];
  selectedOptionId: string | null;
  taskStatus: "idle" | "pending" | "success";
  lessonPlan: LessonPlan | null;
};

export const initialCourseUIState: CourseUIState = {
  step: "home",
  courseId: null,
  topic: "",
  options: [],
  selectedOptionId: null,
  taskStatus: "idle",
  lessonPlan: null,
};
