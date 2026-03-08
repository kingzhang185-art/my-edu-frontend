import { Check, Edit2, FileText, Image as ImageIcon, Lock, PenSquare } from "lucide-react";
import { useMemo, useState } from "react";
import type { Deliverable, MaterialNeed, WorkspaceData } from "../types/course";

type PlanPanelProps = {
  data: WorkspaceData;
  onUpdateCourseName: (name: string) => Promise<void>;
  onToggleDeliverable: (deliverableId: string) => Promise<void>;
  onOpenResult: () => void;
  onExportWord: () => Promise<void>;
};

const tabs = ["课程方案", "输出清单", "素材需求", "最终结果"] as const;

type TabType = (typeof tabs)[number];

function DeliverableItem({ item, onToggle }: { item: Deliverable; onToggle: (deliverableId: string) => Promise<void> }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-gray-50 p-3 hover:bg-gray-100">
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-gray-300 text-blue-600"
        checked={item.checked}
        onChange={() => void onToggle(item.id)}
      />
      <span className="text-sm font-medium text-gray-900">{item.label}</span>
    </label>
  );
}

function MaterialCard({ item }: { item: MaterialNeed }) {
  return (
    <article className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-blue-100 p-2 text-blue-600">
            {item.type === "图片" ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {item.type} x {item.count}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-gray-200 px-2 py-1 text-xs text-gray-700">{item.status}</span>
      </div>
      <div className="mt-2 space-y-1 text-xs text-gray-600">
        <p>用途: {item.usage}</p>
        <p>风格: {item.style}</p>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" className="btn-primary flex-1 px-3 py-2 text-xs">
          立即生成
        </button>
        <button type="button" className="btn-secondary px-3 py-2 text-xs">
          编辑需求
        </button>
      </div>
    </article>
  );
}

export default function PlanPanel({
  data,
  onUpdateCourseName,
  onToggleDeliverable,
  onOpenResult,
  onExportWord,
}: PlanPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>("课程方案");
  const [isEditing, setIsEditing] = useState(false);
  const [courseName, setCourseName] = useState(data.topic);

  const selectedOptionTitle = useMemo(
    () => data.options.find((item) => item.id === data.selectedOptionId)?.title ?? "未选择",
    [data.options, data.selectedOptionId],
  );

  return (
    <aside className="flex h-full w-96 shrink-0 flex-col border-l border-[var(--border)] bg-white">
      <div className="border-b border-[var(--border)]">
        <div className="grid grid-cols-4">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`border-b-2 px-3 py-3 text-sm font-medium transition ${
                activeTab === tab ? "border-blue-600 text-blue-600" : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {activeTab === "课程方案" && (
          <>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">课程名称</label>
              {isEditing ? (
                <div className="flex gap-2">
                  <input className="input-base" value={courseName} onChange={(event) => setCourseName(event.target.value)} />
                  <button
                    type="button"
                    className="rounded-md border border-gray-300 px-2 text-gray-700"
                    onClick={() => {
                      void onUpdateCourseName(courseName.trim() || data.topic);
                      setIsEditing(false);
                    }}
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-3">
                  <p className="text-gray-900">{data.topic}</p>
                  <button type="button" className="text-gray-500" onClick={() => setIsEditing(true)}>
                    <Edit2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3 text-sm">
              <p>
                <span className="font-medium text-gray-700">学段/学科：</span>
                <span className="text-gray-900">
                  {data.courseInfo.grade} · {data.courseInfo.subject}
                </span>
              </p>
              <p>
                <span className="font-medium text-gray-700">课时长度：</span>
                <span className="text-gray-900">{data.courseInfo.duration}</span>
              </p>
              <p>
                <span className="font-medium text-gray-700">学生画像：</span>
                <span className="text-gray-700">{data.courseInfo.audience}</span>
              </p>
            </div>

            <section className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <p className="text-xs font-medium text-blue-700">教学目标</p>
              <p className="mt-1 text-sm text-blue-900">{data.courseInfo.objectives}</p>
            </section>

            <section className="space-y-2">
              <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                <p className="text-xs font-medium text-green-700">重点</p>
                <p className="mt-1 text-sm text-green-900">{data.courseInfo.keyPoints}</p>
              </div>
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-3">
                <p className="text-xs font-medium text-orange-700">难点</p>
                <p className="mt-1 text-sm text-orange-900">{data.courseInfo.difficulty}</p>
              </div>
            </section>

            <section className="flex items-center justify-between rounded-lg border border-purple-200 bg-purple-50 p-3">
              <div>
                <p className="text-xs font-medium text-purple-700">已选教学路线</p>
                <p className="mt-1 text-sm text-purple-900">{selectedOptionTitle}</p>
              </div>
              <Lock className="h-4 w-4 text-purple-600" />
            </section>

            <button type="button" className="btn-secondary w-full text-sm">
              <PenSquare className="mr-2 inline h-4 w-4" /> 编辑方案
            </button>
          </>
        )}

        {activeTab === "输出清单" && (
          <>
            <p className="text-sm text-gray-600">选择本次课程需要交付的内容，AI 会按清单生成。</p>
            <div className="space-y-2">
              {data.deliverables.map((item) => (
                <DeliverableItem key={item.id} item={item} onToggle={onToggleDeliverable} />
              ))}
            </div>
          </>
        )}

        {activeTab === "素材需求" && (
          <>
            <p className="text-sm text-gray-600">AI 自动拆解的素材任务</p>
            <div className="space-y-3">
              {data.materials.map((item) => (
                <MaterialCard key={item.id} item={item} />
              ))}
            </div>
          </>
        )}

        {activeTab === "最终结果" && (
          <div className="rounded-lg border border-gray-200 p-6 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-3 text-sm text-gray-600">{data.taskStatus === "success" ? "内容已生成，可查看预览" : "内容生成中..."}</p>
            <p className="mt-1 text-xs text-gray-500">完成后将在此展示预览</p>
          </div>
        )}
      </div>

      {activeTab === "最终结果" && (
        <div className="space-y-2 border-t border-[var(--border)] p-4">
          <button type="button" className="btn-primary w-full" onClick={() => void onExportWord()}>
            导出 Word
          </button>
          <button type="button" className="btn-secondary w-full" onClick={onOpenResult}>
            一键打包课程包
          </button>
        </div>
      )}
    </aside>
  );
}
