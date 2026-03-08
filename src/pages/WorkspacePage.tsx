import type { PlanOption } from "../stores/courseStore";
import PlanOptionCards from "../components/PlanOptionCards";
import TaskProgress from "../components/TaskProgress";

type WorkspacePageProps = {
  options: PlanOption[];
  selectedOptionId: string | null;
  taskStatus: "idle" | "pending" | "success";
  onSelectOption: (optionId: string) => void;
  onConfirmPlan: () => Promise<void>;
  onGenerate: () => Promise<void>;
  onOpenResult: () => void;
};

export default function WorkspacePage({
  options,
  selectedOptionId,
  taskStatus,
  onSelectOption,
  onConfirmPlan,
  onGenerate,
  onOpenResult,
}: WorkspacePageProps) {
  return (
    <section>
      <h1>课程共创工作台</h1>
      <PlanOptionCards items={options} selectedOptionId={selectedOptionId} onSelect={onSelectOption} />
      <button type="button" onClick={onConfirmPlan}>
        确认方案
      </button>
      <button type="button" onClick={onGenerate}>
        生成教案
      </button>
      <TaskProgress status={taskStatus} />
      <button type="button" onClick={onOpenResult}>
        查看结果
      </button>
    </section>
  );
}
