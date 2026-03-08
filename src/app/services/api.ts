import type { ApiErrorPayload } from "../types/error";
import type {
  ChatResponse,
  CourseListItemResponse,
  ConfirmPlanPayload,
  CourseProjectResponse,
  CreateCoursePayload,
  DeliverableResponse,
  ExportResponse,
  GenerateLessonPlanResponse,
  MessageListResponse,
  PlanOptionsResponse,
  TaskResponse,
  UpdateCoursePayload,
} from "../types/api";

const DEFAULT_API_BASE = "http://localhost:8008/api/v1";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE).replace(/\/+$/, "");

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, options: { status: number; code: string; details?: unknown }) {
    super(message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  const rawBody = await response.text();
  const parsedBody = rawBody ? safeJsonParse(rawBody) : null;

  if (!response.ok) {
    const errorPayload = extractApiError(parsedBody);
    throw new ApiClientError(errorPayload.message, {
      status: response.status,
      code: errorPayload.code,
      details: errorPayload.details,
    });
  }

  return (parsedBody ?? {}) as T;
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function extractApiError(body: unknown): ApiErrorPayload {
  if (typeof body === "object" && body !== null && "error" in body) {
    const nested = (body as { error?: unknown }).error;
    if (typeof nested === "object" && nested !== null) {
      const payload = nested as ApiErrorPayload;
      if (typeof payload.message === "string") {
        return {
          code: typeof payload.code === "string" ? payload.code : "request_failed",
          message: payload.message,
          details: payload.details,
          request_id: payload.request_id,
        };
      }
    }
  }
  return {
    code: "request_failed",
    message: "请求失败，请稍后重试",
  };
}

export function createCourse(payload: CreateCoursePayload): Promise<CourseProjectResponse> {
  return requestJson<CourseProjectResponse>("/courses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listCourses(limit = 20): Promise<CourseListItemResponse[]> {
  return requestJson<CourseListItemResponse[]>(`/courses?limit=${limit}`);
}

export function getCourse(courseId: string): Promise<CourseProjectResponse> {
  return requestJson<CourseProjectResponse>(`/courses/${courseId}`);
}

export function updateCourse(courseId: string, payload: UpdateCoursePayload): Promise<CourseProjectResponse> {
  return requestJson<CourseProjectResponse>(`/courses/${courseId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function sendChat(courseId: string, message: string): Promise<ChatResponse> {
  return requestJson<ChatResponse>(`/courses/${courseId}/chat`, {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export function listMessages(courseId: string): Promise<MessageListResponse> {
  return requestJson<MessageListResponse>(`/courses/${courseId}/messages`);
}

export function createPlanOptions(courseId: string): Promise<PlanOptionsResponse> {
  return requestJson<PlanOptionsResponse>(`/courses/${courseId}/plan-options`, {
    method: "POST",
  });
}

export function confirmPlan(courseId: string, payload: ConfirmPlanPayload): Promise<CourseProjectResponse> {
  return requestJson<CourseProjectResponse>(`/courses/${courseId}/confirm-plan`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function generateLessonPlan(courseId: string): Promise<GenerateLessonPlanResponse> {
  return requestJson<GenerateLessonPlanResponse>(`/courses/${courseId}/generate-lesson-plan`, {
    method: "POST",
  });
}

export function getTask(taskId: string): Promise<TaskResponse> {
  return requestJson<TaskResponse>(`/tasks/${taskId}`);
}

export function getLatestDeliverable(courseId: string): Promise<DeliverableResponse> {
  return requestJson<DeliverableResponse>(`/courses/${courseId}/deliverables/latest`);
}

export function regenerateDeliverableSection(courseId: string, section: string): Promise<DeliverableResponse> {
  return requestJson<DeliverableResponse>(`/courses/${courseId}/deliverables/${section}/regenerate`, {
    method: "POST",
  });
}

export function exportCourse(courseId: string, format: "pdf" | "word"): Promise<ExportResponse> {
  return requestJson<ExportResponse>(`/courses/${courseId}/export`, {
    method: "POST",
    body: JSON.stringify({ format }),
  });
}

export async function pollTaskUntilDone(
  taskId: string,
  options?: { timeoutMs?: number; intervalMs?: number },
): Promise<TaskResponse> {
  const timeoutMs = options?.timeoutMs ?? 30_000;
  const intervalMs = options?.intervalMs ?? 1_000;
  const start = Date.now();

  while (Date.now() - start <= timeoutMs) {
    const task = await getTask(taskId);
    if (task.status === "success" || task.status === "failed") {
      return task;
    }
    await sleep(intervalMs);
  }

  throw new ApiClientError("任务执行超时，请稍后刷新重试", {
    status: 408,
    code: "task_timeout",
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
