import type { LessonPlan, PlanOption } from "../stores/courseStore";

type Course = {
  id: string;
  topic: string;
  stage: string;
};

const courses: Record<string, Course> = {};
const planOptions: Record<string, PlanOption[]> = {};
const lessonPlans: Record<string, LessonPlan> = {};
let nextId = 1;

export async function createCourse(topic: string): Promise<Course> {
  const course: Course = { id: String(nextId++), topic, stage: "draft" };
  courses[course.id] = course;
  return course;
}

export async function getPlanOptions(courseId: string): Promise<PlanOption[]> {
  const options = [
    { id: "option_1", label: "探究式" },
    { id: "option_2", label: "讲练结合" },
    { id: "option_3", label: "情境任务" },
  ];
  planOptions[courseId] = options;
  return options;
}

export async function confirmPlan(courseId: string, optionId: string): Promise<void> {
  const found = planOptions[courseId]?.some((item) => item.id === optionId);
  if (!found) throw new Error("plan option not found");
  courses[courseId].stage = "plan_confirmed";
}

export async function startGeneration(courseId: string): Promise<{ taskId: string }> {
  if (!courses[courseId]) throw new Error("course not found");
  courses[courseId].stage = "generating";
  lessonPlans[courseId] = { timeline: [{ phase: "导入", minutes: 5 }] };
  return { taskId: `task_${courseId}` };
}

export async function getTaskStatus(_taskId: string): Promise<{ status: "pending" | "success" }> {
  return { status: "success" };
}

export async function getLatestDeliverable(courseId: string): Promise<{ lessonPlan: LessonPlan }> {
  return { lessonPlan: lessonPlans[courseId] ?? { timeline: [] } };
}

export async function regenerateSection(courseId: string, section: string): Promise<{ lessonPlan: LessonPlan }> {
  if (section === "timeline") {
    lessonPlans[courseId] = { timeline: [{ phase: "导入", minutes: 8 }] };
  }
  return { lessonPlan: lessonPlans[courseId] };
}

export async function exportDeliverable(courseId: string): Promise<{ exportId: string }> {
  if (!lessonPlans[courseId]) throw new Error("no lesson plan");
  return { exportId: `export_${courseId}` };
}
