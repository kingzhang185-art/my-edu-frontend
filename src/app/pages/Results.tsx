import {
  Copy,
  Download,
  Edit2,
  Eye,
  FileText,
  Image as ImageIcon,
  ListChecks,
  Presentation,
  RefreshCw,
  Save,
  Share2,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { createStaticResultData } from "../mock/staticData";
import { ApiClientError, exportCourse, getCourse, getLatestDeliverable, regenerateDeliverableSection } from "../services/api";
import type { LessonPlanPayload } from "../types/api";
import type { ContentModule, ResultData } from "../types/course";

function resolveIcon(icon: ContentModule["icon"]) {
  switch (icon) {
    case "Presentation":
      return Presentation;
    case "ListChecks":
      return ListChecks;
    case "Image":
      return ImageIcon;
    case "Video":
      return Video;
    default:
      return FileText;
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.message;
  }
  return "请求失败，请稍后重试";
}

function buildModulesFromLessonPlan(lessonPlan: LessonPlanPayload): ContentModule[] {
  const modules: ContentModule[] = [
    { id: "module_lesson_plan", icon: "FileText", title: "教案", description: "完整的教学设计方案", status: "已生成" },
  ];

  if (lessonPlan.timeline && lessonPlan.timeline.length > 0) {
    modules.push({ id: "module_timeline", icon: "Presentation", title: "PPT 大纲", description: "根据课堂时间线生成", status: "已生成" });
  }
  if (lessonPlan.exercises && lessonPlan.exercises.length > 0) {
    modules.push({ id: "module_exercise", icon: "ListChecks", title: "练习题", description: "课堂练习与课后作业", status: "已生成" });
  }
  if (lessonPlan.board_plan) {
    modules.push({ id: "module_board", icon: "FileText", title: "板书设计", description: "板书布局与关键内容", status: "已生成" });
  }

  return modules;
}

function mergeResultData(courseId: string, topic: string, lessonPlan: LessonPlanPayload, grade: string, subject: string): ResultData {
  const fallback = createStaticResultData(courseId, topic);
  fallback.grade = grade;
  fallback.generatedAt = new Date().toLocaleString("zh-CN", { hour12: false });
  fallback.modules = buildModulesFromLessonPlan(lessonPlan);
  fallback.lessonPlanPreview = {
    title: lessonPlan.meta?.topic ? `${grade}${subject}《${lessonPlan.meta.topic}》` : fallback.lessonPlanPreview.title,
    objectives: lessonPlan.objectives && lessonPlan.objectives.length > 0 ? lessonPlan.objectives : fallback.lessonPlanPreview.objectives,
    keyPoint: lessonPlan.key_points?.[0] ?? fallback.lessonPlanPreview.keyPoint,
    difficulty: lessonPlan.difficulty ?? fallback.lessonPlanPreview.difficulty,
  };
  return fallback;
}

function moduleToRegenerateSection(moduleId: string): string | null {
  switch (moduleId) {
    case "module_timeline":
      return "timeline";
    case "module_exercise":
      return "exercises";
    case "module_board":
      return "board_plan";
    default:
      return null;
  }
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const { courseId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const topic = searchParams.get("topic") ?? "未命名课程";

  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [regeneratingModuleId, setRegeneratingModuleId] = useState<string | null>(null);
  const [data, setData] = useState(() => createStaticResultData(courseId || "unknown", topic));

  useEffect(() => {
    let cancelled = false;

    if (!courseId) {
      navigate("/");
      return () => {
        cancelled = true;
      };
    }

    async function loadRealResult() {
      setLoading(true);
      setErrorText(null);
      try {
        const [course, deliverable] = await Promise.all([getCourse(courseId), getLatestDeliverable(courseId)]);
        if (cancelled) return;

        setData(mergeResultData(course.id, course.topic, deliverable.lesson_plan, course.grade, course.subject));
      } catch (error) {
        if (cancelled) return;
        setErrorText(toErrorMessage(error));
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadRealResult();
    return () => {
      cancelled = true;
    };
  }, [courseId, navigate, topic]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-[var(--border)] bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <button
            type="button"
            className="text-sm text-blue-600"
            onClick={() => navigate(`/workspace/${data.courseId}?topic=${encodeURIComponent(data.courseName)}`)}
          >
            ← 返回工作台
          </button>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{data.courseName}</h1>
              <p className="mt-2 text-sm text-gray-600">
                生成时间: {data.generatedAt} · {data.grade} · {data.modules.length} 个内容模块
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {loading && (
          <div className="mb-6 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">正在加载最新生成内容...</div>
        )}
        {errorText && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{errorText}</div>
        )}

        <section className="mb-8 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 p-8 text-white">
          <h2 className="text-2xl font-semibold">课程包已生成完成 🎉</h2>
          <p className="mt-3 max-w-2xl text-blue-50">
            已为您生成完整的教学内容包，包含教案、课件、练习题和多媒体素材，可直接下载使用。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-medium text-blue-700"
              onClick={async () => {
                if (!courseId) return;
                setBusy(true);
                setErrorText(null);
                try {
                  const exported = await exportCourse(courseId, "pdf");
                  window.open(exported.download_url, "_blank", "noopener,noreferrer");
                } catch (error) {
                  setErrorText(toErrorMessage(error));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Download className="h-4 w-4" /> {busy ? "导出中..." : "导出完整课程包"}
            </button>
            <button type="button" className="rounded-xl border border-white/30 bg-blue-600/40 px-6 py-3 font-medium text-white">
              预览全部内容
            </button>
          </div>
        </section>

        <section className="mb-8">
          <h3 className="mb-6 text-xl font-semibold text-gray-900">生成内容</h3>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.modules.map((module) => {
              const Icon = resolveIcon(module.icon);
              const regenerateSection = moduleToRegenerateSection(module.id);
              const canRegenerate = Boolean(regenerateSection);
              const regenerating = regeneratingModuleId === module.id;

              return (
                <article key={module.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">{module.status}</span>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900">{module.title}</h4>
                  <p className="mt-1 text-sm text-gray-600">{module.description}</p>
                  <div className="mt-4 flex gap-2">
                    <button type="button" className="btn-secondary flex-1 text-sm">
                      <Eye className="mr-1 inline h-4 w-4" /> 预览
                    </button>
                    <button type="button" className="btn-secondary px-3" aria-label="编辑">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="btn-secondary px-3"
                      aria-label="重新生成"
                      disabled={!courseId || !canRegenerate || regenerating}
                      onClick={async () => {
                        if (!courseId || !regenerateSection) return;
                        setRegeneratingModuleId(module.id);
                        setErrorText(null);
                        try {
                          const refreshed = await regenerateDeliverableSection(courseId, regenerateSection);
                          const course = await getCourse(courseId);
                          setData(mergeResultData(course.id, course.topic, refreshed.lesson_plan, course.grade, course.subject));
                        } catch (error) {
                          setErrorText(toErrorMessage(error));
                        } finally {
                          setRegeneratingModuleId(null);
                        }
                      }}
                    >
                      <RefreshCw className={`h-4 w-4 ${regenerating ? "animate-spin" : ""}`} />
                    </button>
                    <button type="button" className="rounded-lg bg-blue-100 px-3 text-blue-700" aria-label="下载">
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">更多操作</h3>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-secondary inline-flex items-center gap-2">
              <Share2 className="h-4 w-4" /> 分享给同事
            </button>
            <button type="button" className="btn-secondary inline-flex items-center gap-2">
              <Copy className="h-4 w-4" /> 复制为新课程
            </button>
            <button type="button" className="btn-secondary inline-flex items-center gap-2">
              <Save className="h-4 w-4" /> 保存到机构模板库
            </button>
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">教案预览</h3>
          <div className="space-y-4 rounded-lg bg-gray-50 p-6 text-sm text-gray-700">
            <div>
              <h4 className="font-semibold text-gray-900">课程名称</h4>
              <p>{data.lessonPlanPreview.title}</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">教学目标</h4>
              <ul className="mt-1 list-disc pl-5">
                {data.lessonPlanPreview.objectives.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">教学重点</h4>
              <p>{data.lessonPlanPreview.keyPoint}</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">教学难点</h4>
              <p>{data.lessonPlanPreview.difficulty}</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
