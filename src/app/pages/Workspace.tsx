import { BookOpen, ChevronLeft, Menu, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import ChatPanel from "../components/ChatPanel";
import PlanPanel from "../components/PlanPanel";
import Sidebar from "../components/Sidebar";
import { mapPlanOptionsFromApi, staticDeliverables, staticMaterials } from "../mock/staticData";
import {
  ApiClientError,
  confirmPlan,
  createPlanOptions,
  exportCourse,
  generateLessonPlan,
  getCourse,
  getLatestDeliverable,
  listCourses,
  listMessages,
  pollTaskUntilDone,
  sendChat,
  updateCourse,
} from "../services/api";
import type { CourseListItemResponse, MessageItemResponse } from "../types/api";
import type { CourseStatus, Message, PlanOption, WorkspaceData } from "../types/course";

const pendingGenerationSteps = ["教案设计生成中", "PPT 大纲生成中", "练习题生成中", "板书设计生成中", "教学素材需求拆解中"];
const successGenerationSteps = [
  "✓ 教案设计生成完成",
  "✓ PPT 大纲生成完成",
  "✓ 练习题生成完成",
  "✓ 板书设计生成完成",
  "✓ 教学素材需求拆解完成",
];

let messageIdSeed = 1000;

function nextMessageId(): number {
  messageIdSeed += 1;
  return messageIdSeed;
}

function toDurationLabel(duration: number): string {
  return `${duration} 分钟`;
}

function stageToStep(stage: string): number {
  switch (stage) {
    case "clarifying":
      return 1;
    case "options_ready":
      return 2;
    case "plan_confirmed":
      return 2;
    case "generating":
      return 3;
    case "generated":
    case "reviewed":
      return 4;
    default:
      return 0;
  }
}

function stageToTaskStatus(stage: string): WorkspaceData["taskStatus"] {
  switch (stage) {
    case "generating":
      return "pending";
    case "reviewed":
      return "success";
    default:
      return "idle";
  }
}

function stageToRecentStatus(stage: string): CourseStatus {
  switch (stage) {
    case "reviewed":
      return "已完成";
    case "generating":
      return "生成中";
    case "options_ready":
    case "plan_confirmed":
      return "方案确认";
    default:
      return "澄清中";
  }
}

function createMessage(payload: Omit<Message, "id" | "timestamp">): Message {
  return {
    id: nextMessageId(),
    timestamp: new Date(),
    ...payload,
  };
}

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.message;
  }
  return "请求失败，请检查后端服务后重试";
}

function formatRecentUpdatedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "刚刚";
  }
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) {
    return "刚刚";
  }
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) {
    return `${mins} 分钟前`;
  }
  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return `${hours} 小时前`;
  }
  const days = Math.floor(hours / 24);
  return `${days} 天前`;
}

function mapRecentCourses(items: CourseListItemResponse[]): WorkspaceData["recentCourses"] {
  return items.map((item) => ({
    id: item.id,
    name: item.topic,
    grade: item.grade,
    status: stageToRecentStatus(item.stage),
    updatedAt: formatRecentUpdatedAt(item.updated_at),
  }));
}

function mapHistoryMessages(items: MessageItemResponse[]): Message[] {
  return items.map((item) => ({
    id: nextMessageId(),
    type: item.role === "user" ? "user" : "ai",
    content: item.content,
    timestamp: new Date(item.created_at),
  }));
}

function createInitialWorkspaceData(courseId: string, topic: string): WorkspaceData {
  return {
    courseId,
    topic,
    currentStage: 0,
    taskStatus: "idle",
    courseInfo: {
      grade: "",
      subject: "",
      duration: "",
      audience: "待补充",
      objectives: "待补充",
      keyPoints: "待补充",
      difficulty: "待补充",
      approach: "待选择",
    },
    options: [],
    selectedOptionId: null,
    messages: [],
    recentCourses: [],
    deliverables: staticDeliverables.map((item) => ({ ...item })),
    materials: staticMaterials.map((item) => ({ ...item })),
    generationSteps: [],
  };
}

function shouldHydrateOptions(stage: string): boolean {
  return ["options_ready", "plan_confirmed", "generating", "generated", "reviewed"].includes(stage);
}

export default function WorkspacePage() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();

  const resolvedCourseId = courseId ?? "";
  const topicFromQuery = searchParams.get("topic") ?? "";

  const [data, setData] = useState<WorkspaceData>(() => createInitialWorkspaceData(resolvedCourseId, topicFromQuery));
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isPlanDrawerOpen, setIsPlanDrawerOpen] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!resolvedCourseId) {
      navigate("/");
      return () => {
        cancelled = true;
      };
    }

    const baseTopic = topicFromQuery || "未命名课程";
    setData(createInitialWorkspaceData(resolvedCourseId, baseTopic));
    setErrorText(null);

    async function bootstrapRemoteCourse() {
      setIsBootstrapping(true);
      try {
        const [course, history, recent] = await Promise.all([
          getCourse(resolvedCourseId),
          listMessages(resolvedCourseId),
          listCourses(20),
        ]);
        if (cancelled) return;

        let options: PlanOption[] = [];
        if (shouldHydrateOptions(course.stage)) {
          try {
            const optionsResponse = await createPlanOptions(resolvedCourseId);
            options = mapPlanOptionsFromApi(optionsResponse.items);
          } catch {
            options = [];
          }
        }

        const historyMessages = mapHistoryMessages(history.items);
        setData((prev) => ({
          ...prev,
          courseId: course.id,
          topic: course.topic,
          currentStage: stageToStep(course.stage),
          taskStatus: stageToTaskStatus(course.stage),
          generationSteps: course.stage === "reviewed" ? successGenerationSteps : course.stage === "generating" ? pendingGenerationSteps : [],
          courseInfo: {
            ...prev.courseInfo,
            grade: course.grade,
            subject: course.subject,
            duration: toDurationLabel(course.duration),
          },
          messages: historyMessages,
          options,
          selectedOptionId: course.selected_option_id ?? null,
          recentCourses: mapRecentCourses(recent),
        }));
      } catch (error) {
        if (cancelled) return;
        setErrorText(toErrorMessage(error));
      } finally {
        if (!cancelled) {
          setIsBootstrapping(false);
        }
      }
    }

    void bootstrapRemoteCourse();
    return () => {
      cancelled = true;
    };
  }, [navigate, resolvedCourseId, topicFromQuery]);

  const selectedOption = useMemo(
    () => data.options.find((item) => item.id === data.selectedOptionId) ?? null,
    [data.options, data.selectedOptionId],
  );

  const handleSend = async () => {
    if (!input.trim()) return;
    const normalizedInput = input.trim();
    const userMessage = createMessage({ type: "user", content: normalizedInput });

    setIsTyping(true);
    setErrorText(null);
    setInput("");
    setData((prev) => ({
      ...prev,
      currentStage: Math.max(prev.currentStage, 1),
      messages: [...prev.messages, userMessage],
    }));

    try {
      const chat = await sendChat(resolvedCourseId, normalizedInput);
      const shouldRequestOptions = data.options.length === 0;

      setData((prev) => ({
        ...prev,
        currentStage: Math.max(prev.currentStage, 1),
        messages: [
          ...prev.messages,
          createMessage({ type: "ai", content: chat.assistant_reply }),
          ...(chat.next_question ? [createMessage({ type: "ai", content: chat.next_question })] : []),
        ],
      }));

      if (shouldRequestOptions) {
        const optionsResponse = await createPlanOptions(resolvedCourseId);
        const options = mapPlanOptionsFromApi(optionsResponse.items);
        setData((prev) => ({
          ...prev,
          options,
          currentStage: Math.max(prev.currentStage, 2),
          messages: [
            ...prev.messages,
            createMessage({
              type: "options",
              content: "请选择一个方案",
              options,
            }),
          ],
        }));
      }
    } catch (error) {
      setErrorText(toErrorMessage(error));
      setData((prev) => ({
        ...prev,
        messages: [...prev.messages, createMessage({ type: "ai", content: "接口调用失败，请稍后重试。" })],
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const handleSelectOption = async (option: PlanOption) => {
    setErrorText(null);
    try {
      const updatedCourse = await confirmPlan(resolvedCourseId, { option_id: option.id });
      setData((prev) => ({
        ...prev,
        selectedOptionId: option.id,
        currentStage: Math.max(prev.currentStage, 2),
        courseInfo: {
          ...prev.courseInfo,
          approach: option.title,
          grade: updatedCourse.grade,
          subject: updatedCourse.subject,
          duration: toDurationLabel(updatedCourse.duration),
        },
        messages: [...prev.messages, createMessage({ type: "user", content: `我选择 ${option.title}` })],
      }));
    } catch (error) {
      setErrorText(toErrorMessage(error));
    }
  };

  const handleConfirmGenerate = async () => {
    if (!data.selectedOptionId) return;

    setData((prev) => ({
      ...prev,
      taskStatus: "pending",
      currentStage: 3,
      generationSteps: pendingGenerationSteps,
    }));
    setErrorText(null);

    try {
      const started = await generateLessonPlan(resolvedCourseId);
      const task = await pollTaskUntilDone(started.task_id, { timeoutMs: 60_000, intervalMs: 1_000 });

      if (task.status === "success") {
        await getLatestDeliverable(resolvedCourseId);
        setData((prev) => ({
          ...prev,
          taskStatus: "success",
          currentStage: 4,
          generationSteps: successGenerationSteps,
          messages: [...prev.messages, createMessage({ type: "ai", content: "已完成生成并通过质检，您现在可以查看结果并导出。" })],
        }));
        return;
      }

      setData((prev) => ({
        ...prev,
        taskStatus: "idle",
        generationSteps: [],
        messages: [...prev.messages, createMessage({ type: "ai", content: "生成任务失败，请调整方案后重试。" })],
      }));
    } catch (error) {
      setErrorText(toErrorMessage(error));
      setData((prev) => ({
        ...prev,
        taskStatus: "idle",
        generationSteps: [],
      }));
    }
  };

  const handleOpenCourse = async (id: string) => {
    if (!id) {
      navigate("/");
      return;
    }

    navigate(`/workspace/${id}`);
  };

  const handleUpdateCourseName = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === data.topic) return;

    setErrorText(null);
    try {
      const updated = await updateCourse(resolvedCourseId, { topic: trimmed });
      const recent = await listCourses(20);
      setData((prev) => ({
        ...prev,
        topic: updated.topic,
        recentCourses: mapRecentCourses(recent),
      }));
    } catch (error) {
      setErrorText(toErrorMessage(error));
    }
  };

  const handleToggleDeliverable = async (deliverableId: string) => {
    setData((prev) => ({
      ...prev,
      deliverables: prev.deliverables.map((item) => (item.id === deliverableId ? { ...item, checked: !item.checked } : item)),
    }));
  };

  const handleExportWord = async () => {
    setErrorText(null);
    try {
      const exported = await exportCourse(resolvedCourseId, "word");
      window.open(exported.download_url, "_blank", "noopener,noreferrer");
    } catch (error) {
      setErrorText(toErrorMessage(error));
    }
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
          <Sidebar courses={data.recentCourses} onOpenCourse={handleOpenCourse} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          {isBootstrapping && (
            <div className="border-b border-blue-100 bg-blue-50 px-6 py-2 text-sm text-blue-700">正在同步课程数据...</div>
          )}
          {errorText && (
            <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-sm text-amber-700">{errorText}</div>
          )}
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
        </div>

        <div className="hidden lg:block">
          <PlanPanel
            data={data}
            onUpdateCourseName={handleUpdateCourseName}
            onToggleDeliverable={handleToggleDeliverable}
            onOpenResult={() => navigate(`/results/${data.courseId}?topic=${encodeURIComponent(data.topic)}`)}
            onExportWord={handleExportWord}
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
              onExportWord={handleExportWord}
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
