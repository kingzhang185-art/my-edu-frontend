import { BookOpen, ChevronLeft, Menu, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import ChatPanel from "../components/ChatPanel";
import PlanPanel from "../components/PlanPanel";
import Sidebar from "../components/Sidebar";
import {
  addClarificationMessages,
  createStaticWorkspaceData,
  defaultTopicByCourseId,
  selectedApproachTitle,
  staticRecentCourses,
} from "../mock/staticData";
import type { PlanOption, WorkspaceData } from "../types/course";

export default function WorkspacePage() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();

  const resolvedCourseId = courseId ?? "demo";
  const topicFromQuery = searchParams.get("topic") ?? "";
  const fallbackTopic = defaultTopicByCourseId(resolvedCourseId);

  const [data, setData] = useState<WorkspaceData>(() =>
    createStaticWorkspaceData(resolvedCourseId, topicFromQuery || fallbackTopic),
  );
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isPlanDrawerOpen, setIsPlanDrawerOpen] = useState(false);

  useEffect(() => {
    setData(createStaticWorkspaceData(resolvedCourseId, topicFromQuery || fallbackTopic));
  }, [resolvedCourseId, topicFromQuery, fallbackTopic]);

  const selectedOption = useMemo(
    () => data.options.find((item) => item.id === data.selectedOptionId) ?? null,
    [data.options, data.selectedOptionId],
  );

  const handleSend = async () => {
    if (!input.trim()) return;
    setIsTyping(true);

    setData((prev) => {
      const nextMessages = [
        ...prev.messages,
        { id: Date.now(), type: "user" as const, content: input.trim(), timestamp: new Date() },
      ];

      return {
        ...prev,
        currentStage: Math.max(prev.currentStage, 1),
        messages: addClarificationMessages(nextMessages),
      };
    });

    setInput("");
    setIsTyping(false);
  };

  const handleSelectOption = async (option: PlanOption) => {
    setData((prev) => ({
      ...prev,
      selectedOptionId: option.id,
      currentStage: Math.max(prev.currentStage, 2),
      courseInfo: {
        ...prev.courseInfo,
        approach: selectedApproachTitle(option.id),
      },
      messages: [
        ...prev.messages,
        {
          id: Date.now(),
          type: "user",
          content: `我选择 ${option.title}`,
          timestamp: new Date(),
        },
      ],
    }));
  };

  const handleConfirmGenerate = async () => {
    if (!data.selectedOptionId) return;

    setData((prev) => ({
      ...prev,
      taskStatus: "success",
      currentStage: 4,
      generationSteps: [
        "✓ 教案设计生成完成",
        "✓ PPT 大纲生成完成",
        "✓ 练习题生成完成",
        "✓ 板书设计生成完成",
        "✓ 教学素材需求拆解完成",
      ],
      messages: [
        ...prev.messages,
        {
          id: Date.now(),
          type: "ai",
          content: "太好了！我将基于这个方案为您生成完整的教学内容，已全部完成。",
          timestamp: new Date(),
        },
      ],
    }));
  };

  const handleOpenCourse = async (id: string) => {
    if (!id) {
      navigate("/");
      return;
    }
    const nextTopic = defaultTopicByCourseId(id);
    navigate(`/workspace/${id}?topic=${encodeURIComponent(nextTopic)}`);
  };

  const handleUpdateCourseName = async (name: string) => {
    setData((prev) => ({ ...prev, topic: name }));
  };

  const handleToggleDeliverable = async (deliverableId: string) => {
    setData((prev) => ({
      ...prev,
      deliverables: prev.deliverables.map((item) =>
        item.id === deliverableId ? { ...item, checked: !item.checked } : item,
      ),
    }));
  };

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border)] bg-white px-6">
        <div className="flex items-center gap-4">
          <button type="button" className="inline-flex items-center gap-1 text-sm text-blue-600" onClick={() => navigate("/")}
          >
            <ChevronLeft className="h-4 w-4" /> 返回首页
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">课程共创工作台</h1>
            <p className="text-xs text-gray-500">{data.topic}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-secondary hidden items-center gap-2 text-sm sm:inline-flex">
            <Save className="h-4 w-4" /> 保存草稿
          </button>
          <button
            type="button"
            className="btn-primary text-sm"
            onClick={() => navigate(`/results/${data.courseId}?topic=${encodeURIComponent(data.topic)}`)}
            aria-label="查看结果"
          >
            查看结果
          </button>
          <button
            type="button"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 lg:hidden"
            onClick={() => setIsPlanDrawerOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="hidden lg:block">
          <Sidebar courses={staticRecentCourses} onOpenCourse={handleOpenCourse} />
        </div>

        <ChatPanel
          currentStage={data.currentStage}
          messages={data.messages}
          taskStatus={data.taskStatus}
          generationSteps={data.generationSteps}
          input={input}
          selectedOptionId={data.selectedOptionId}
          isTyping={isTyping}
          hasTopic={Boolean(data.topic)}
          onInputChange={setInput}
          onSend={handleSend}
          onSelectOption={handleSelectOption}
          onConfirmGenerate={handleConfirmGenerate}
          onContinueDiscuss={() => setInput("我想继续细化这个方案")}
        />

        <div className="hidden lg:block">
          <PlanPanel
            data={data}
            onUpdateCourseName={handleUpdateCourseName}
            onToggleDeliverable={handleToggleDeliverable}
            onOpenResult={() => navigate(`/results/${data.courseId}?topic=${encodeURIComponent(data.topic)}`)}
          />
        </div>
      </div>

      {isPlanDrawerOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setIsPlanDrawerOpen(false)}>
          <div className="absolute bottom-0 right-0 top-0 w-[92%] max-w-md bg-white shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
                <BookOpen className="h-4 w-4" /> 课程侧栏
              </div>
              <button type="button" className="text-sm text-gray-500" onClick={() => setIsPlanDrawerOpen(false)}>
                关闭
              </button>
            </div>
            <PlanPanel
              data={data}
              onUpdateCourseName={handleUpdateCourseName}
              onToggleDeliverable={handleToggleDeliverable}
              onOpenResult={() => navigate(`/results/${data.courseId}?topic=${encodeURIComponent(data.topic)}`)}
            />
          </div>
        </div>
      )}

      {selectedOption && (
        <div className="sr-only" aria-live="polite">
          已选方案：{selectedOption.title}
        </div>
      )}
    </div>
  );
}
