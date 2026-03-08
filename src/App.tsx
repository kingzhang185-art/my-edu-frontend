import { useState } from "react";

import HomePage from "./pages/HomePage";
import ResultPage from "./pages/ResultPage";
import WorkspacePage from "./pages/WorkspacePage";
import {
  confirmPlan,
  createCourse,
  exportDeliverable,
  getLatestDeliverable,
  getPlanOptions,
  getTaskStatus,
  regenerateSection,
  startGeneration,
} from "./services/api";
import { initialCourseUIState } from "./stores/courseStore";

export default function App() {
  const [state, setState] = useState(initialCourseUIState);

  const handleStart = async (topic: string) => {
    const course = await createCourse(topic);
    const options = await getPlanOptions(course.id);
    setState((prev) => ({ ...prev, courseId: course.id, topic, options, step: "workspace" }));
  };

  const handleSelectOption = (optionId: string) => {
    setState((prev) => ({ ...prev, selectedOptionId: optionId }));
  };

  const handleConfirmPlan = async () => {
    if (!state.courseId || !state.selectedOptionId) return;
    await confirmPlan(state.courseId, state.selectedOptionId);
  };

  const handleGenerate = async () => {
    if (!state.courseId) return;
    setState((prev) => ({ ...prev, taskStatus: "pending" }));
    const task = await startGeneration(state.courseId);
    const status = await getTaskStatus(task.taskId);
    if (status.status === "success") {
      const deliverable = await getLatestDeliverable(state.courseId);
      setState((prev) => ({ ...prev, taskStatus: "success", lessonPlan: deliverable.lessonPlan }));
    }
  };

  const handleOpenResult = () => {
    setState((prev) => ({ ...prev, step: "result" }));
  };

  const handleRegenerateTimeline = async () => {
    if (!state.courseId) return;
    const deliverable = await regenerateSection(state.courseId, "timeline");
    setState((prev) => ({ ...prev, lessonPlan: deliverable.lessonPlan }));
  };

  const handleExport = async () => {
    if (!state.courseId) return;
    await exportDeliverable(state.courseId);
  };

  if (state.step === "home") {
    return <HomePage onStart={handleStart} />;
  }

  if (state.step === "workspace") {
    return (
      <WorkspacePage
        options={state.options}
        selectedOptionId={state.selectedOptionId}
        taskStatus={state.taskStatus}
        onSelectOption={handleSelectOption}
        onConfirmPlan={handleConfirmPlan}
        onGenerate={handleGenerate}
        onOpenResult={handleOpenResult}
      />
    );
  }

  return (
    <ResultPage
      lessonPlan={state.lessonPlan}
      onRegenerateTimeline={handleRegenerateTimeline}
      onExport={handleExport}
    />
  );
}
