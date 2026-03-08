import { FormEvent, useState } from "react";

type HomePageProps = {
  onStart: (topic: string) => Promise<void>;
};

export default function HomePage({ onStart }: HomePageProps) {
  const [topic, setTopic] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!topic.trim()) return;
    await onStart(topic.trim());
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="topic">课程主题</label>
      <input id="topic" value={topic} onChange={(event) => setTopic(event.target.value)} />
      <button type="submit">开始共创</button>
    </form>
  );
}
