import type { PlanOption } from "../stores/courseStore";

type PlanOptionCardsProps = {
  items: PlanOption[];
  selectedOptionId: string | null;
  onSelect: (optionId: string) => void;
};

export default function PlanOptionCards({
  items,
  selectedOptionId,
  onSelect,
}: PlanOptionCardsProps) {
  return (
    <div>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item.id)}
          style={{ fontWeight: selectedOptionId === item.id ? 700 : 400 }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
