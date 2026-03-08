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
import { useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { createStaticResultData } from "../mock/staticData";
import type { ContentModule } from "../types/course";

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

export default function ResultsPage() {
  const navigate = useNavigate();
  const { courseId = "demo" } = useParams();
  const [searchParams] = useSearchParams();
  const topic = searchParams.get("topic") ?? "植物的蒸腾作用";

  const [busy, setBusy] = useState(false);
  const data = useMemo(() => createStaticResultData(courseId, topic), [courseId, topic]);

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
                setBusy(true);
                await Promise.resolve();
                setBusy(false);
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
                    <button type="button" className="btn-secondary px-3" aria-label="重新生成">
                      <RefreshCw className="h-4 w-4" />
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
