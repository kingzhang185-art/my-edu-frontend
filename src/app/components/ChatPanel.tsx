import { CheckCircle2, Loader2, Send, Sparkles } from "lucide-react";
import type { Message, PlanOption } from "../types/course";

type ChatPanelProps = {
  currentStage: number;
  messages: Message[];
  taskStatus: "idle" | "pending" | "success";
  generationSteps: string[];
  input: string;
  selectedOptionId: string | null;
  isTyping: boolean;
  hasTopic: boolean;
  onInputChange: (value: string) => void;
  onSend: () => Promise<void>;
  onSelectOption: (option: PlanOption) => Promise<void>;
  onConfirmGenerate: () => Promise<void>;
  onContinueDiscuss: () => void;
};

const stages = ["需求澄清", "头脑风暴", "方案确认", "内容生成", "质检导出"];

const quickReplies = ["更偏趣味互动", "更偏知识讲授", "增加实验环节", "加强练习巩固", "需要 PPT", "需要配图"];

function formatTime(date: Date) {
  return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function EmptyWorkspace() {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-dashed border-blue-200 bg-blue-50/70 p-8 text-center">
      <Sparkles className="mx-auto mb-3 h-12 w-12 text-blue-600" />
      <p className="text-lg font-semibold text-gray-900">开始与 AI 共创您的课程</p>
      <p className="mt-2 text-sm text-gray-600">我会帮助您澄清需求、设计方案、生成内容</p>
    </div>
  );
}

function ConfirmationBanner({
  selectedOption,
  onConfirmGenerate,
  onContinueDiscuss,
}: {
  selectedOption: PlanOption;
  onConfirmGenerate: () => Promise<void>;
  onContinueDiscuss: () => void;
}) {
  return (
    <div className="rounded-xl border border-purple-200 bg-purple-50 p-4">
      <p className="text-sm font-medium text-purple-900">您已选择{selectedOption.title}，是否开始生成？</p>
      <div className="mt-3 flex gap-2">
        <button type="button" className="btn-secondary text-sm" onClick={onContinueDiscuss}>
          继续讨论
        </button>
        <button type="button" className="btn-primary text-sm" onClick={onConfirmGenerate}>
          确认开始生成
        </button>
      </div>
    </div>
  );
}

function GeneratingProgress({ status, steps }: { status: "idle" | "pending" | "success"; steps: string[] }) {
  if (status === "idle") return null;

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
      <p className="text-sm font-semibold text-blue-900">{status === "pending" ? "内容生成中..." : "内容已生成完成"}</p>
      <ul className="mt-2 space-y-1 text-sm text-blue-800">
        {steps.map((item) => (
          <li key={item} className="flex items-center gap-2">
            {item.startsWith("✓") ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{item.replace(/^✓\s?/, "")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ChatPanel({
  currentStage,
  messages,
  taskStatus,
  generationSteps,
  input,
  selectedOptionId,
  isTyping,
  hasTopic,
  onInputChange,
  onSend,
  onSelectOption,
  onConfirmGenerate,
  onContinueDiscuss,
}: ChatPanelProps) {
  const selectedOption = messages
    .flatMap((message) => message.options ?? [])
    .find((option) => option.id === selectedOptionId);

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-gray-50">
      <div className="border-b border-[var(--border)] bg-white p-4">
        <div className="flex items-center gap-2">
          {stages.map((stage, index) => {
            const reached = index <= currentStage;
            return (
              <div key={stage} className="flex min-w-0 flex-1 items-center">
                <div className="flex min-w-0 flex-col items-center">
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-full text-sm font-semibold ${
                      reached ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className={`mt-1 text-[11px] font-medium ${reached ? "text-blue-600" : "text-gray-500"}`}>{stage}</span>
                </div>
                {index < stages.length - 1 && (
                  <span className={`mx-2 h-0.5 flex-1 rounded ${index < currentStage ? "bg-blue-600" : "bg-gray-200"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {!hasTopic && messages.length === 0 && <EmptyWorkspace />}

        {hasTopic && messages.length === 0 && <EmptyWorkspace />}

        {messages.map((message) => {
          if (message.type === "options") {
            return (
              <div key={message.id} className="space-y-3">
                {(message.options ?? []).map((option) => {
                  const selected = selectedOptionId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={`block w-full rounded-xl border-2 p-4 text-left transition ${
                        selected
                          ? "border-blue-500 bg-blue-50 shadow-md"
                          : "border-gray-200 bg-white shadow-sm hover:border-blue-300 hover:shadow-md"
                      }`}
                      onClick={() => onSelectOption(option)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-gray-900">{option.title}</p>
                          <p className="mt-1 text-sm text-gray-600">{option.description}</p>
                        </div>
                        {selected && <CheckCircle2 className="h-5 w-5 text-blue-600" />}
                      </div>
                      <ul className="mt-3 space-y-1">
                        {option.features.map((feature) => (
                          <li key={feature} className="flex items-center gap-2 text-sm text-gray-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            );
          }

          if (message.type === "user") {
            return (
              <div key={message.id} className="flex justify-end">
                <div className="max-w-md rounded-xl bg-blue-600 p-4 text-white shadow-sm">
                  <p className="whitespace-pre-line text-sm">{message.content}</p>
                </div>
              </div>
            );
          }

          return (
            <div key={message.id} className="flex gap-3">
              <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-600 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="max-w-2xl">
                <div className="rounded-xl bg-white p-4 text-sm text-gray-800 shadow-sm">
                  <p className="whitespace-pre-line">{message.content}</p>
                </div>
                <span className="mt-1 block text-xs text-gray-500">{formatTime(message.timestamp)}</span>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex gap-3">
            <div className="mt-1 grid h-8 w-8 place-items-center rounded-full bg-blue-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            </div>
          </div>
        )}

        {selectedOption && (
          <ConfirmationBanner
            selectedOption={selectedOption}
            onConfirmGenerate={onConfirmGenerate}
            onContinueDiscuss={onContinueDiscuss}
          />
        )}

        <GeneratingProgress status={taskStatus} steps={generationSteps} />
      </div>

      {messages.length > 0 && (
        <div className="px-6 py-2">
          <div className="flex flex-wrap gap-2">
            {quickReplies.map((reply) => (
              <button key={reply} type="button" className="btn-chip" onClick={() => onInputChange(reply)}>
                {reply}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-[var(--border)] bg-white p-4">
        <div className="flex gap-2">
          <input
            className="input-base flex-1"
            placeholder="补充你的要求，或让 AI 继续细化这节课"
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void onSend();
              }
            }}
          />
          <button type="button" className="btn-primary inline-flex items-center gap-2" onClick={() => void onSend()} disabled={!input.trim()}>
            <Send className="h-4 w-4" /> 发送
          </button>
        </div>
        <div className="mt-2 flex gap-3 text-sm text-gray-600">
          <button type="button" className="hover:text-gray-900" onClick={() => void onConfirmGenerate()}>
            继续生成
          </button>
          <button type="button" className="hover:text-gray-900" onClick={onContinueDiscuss}>
            重新发散
          </button>
        </div>
      </div>
    </section>
  );
}
