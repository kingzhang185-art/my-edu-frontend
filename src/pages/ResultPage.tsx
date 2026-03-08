import type { LessonPlan } from "../stores/courseStore";

type ResultPageProps = {
  lessonPlan: LessonPlan | null;
  onRegenerateTimeline: () => Promise<void>;
  onExport: () => Promise<void>;
};

export default function ResultPage({ lessonPlan, onRegenerateTimeline, onExport }: ResultPageProps) {
  return (
    <section>
      <h1>教案结果</h1>
      <ul>
        {(lessonPlan?.timeline ?? []).map((item, index) => (
          <li key={`${item.phase}-${index}`}>{item.phase}</li>
        ))}
      </ul>
      <button type="button" onClick={onRegenerateTimeline}>
        重生成时间线
      </button>
      <button type="button" onClick={onExport}>
        导出
      </button>
    </section>
  );
}
