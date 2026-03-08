type TaskProgressProps = {
  status: "idle" | "pending" | "success";
};

export default function TaskProgress({ status }: TaskProgressProps) {
  if (status === "idle") return null;
  if (status === "pending") return <p>生成中...</p>;
  return <p>已生成</p>;
}
