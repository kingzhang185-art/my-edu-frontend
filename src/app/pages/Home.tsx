import { BookOpen, Layers3, Sparkles, Zap } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCourse } from "../services/api";

const quickTopics = ["学科辅导", "幼儿启蒙", "素质教育", "语言培训", "职业教育"];

const capabilityCards = [
  {
    icon: Sparkles,
    title: "共创式备课",
    description: "先讨论，再生成，不直接硬出结果",
  },
  {
    icon: Layers3,
    title: "多 Agent 协同",
    description: "教案、练习、课件、素材协同产出",
  },
  {
    icon: Zap,
    title: "多模态内容",
    description: "支持图片、讲义、视频脚本等素材需求",
  },
];

const sampleCourses = [
  {
    title: "小学科学实验课",
    subtitle: "《植物的蒸腾作用》",
    grade: "小学四年级",
    types: "教案、PPT、实验指导",
  },
  {
    title: "初中英语语法课",
    subtitle: "过去进行时复习课",
    grade: "初中二年级",
    types: "教案、练习题、课件",
  },
  {
    title: "幼儿绘本活动课",
    subtitle: "《春天的花园》",
    grade: "幼儿大班",
    types: "教案、活动卡片、素材",
  },
  {
    title: "职业培训口播课",
    subtitle: "公众演讲技巧",
    grade: "成人职业",
    types: "讲稿、PPT、视频脚本",
  },
];

const placeholders = [
  "例如：小学四年级《植物的蒸腾作用》",
  "例如：初中英语过去进行时复习课",
  "例如：幼儿美术《春天的花园》",
];

export default function HomePage() {
  const navigate = useNavigate();
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const placeholder = useMemo(() => placeholders[new Date().getSeconds() % placeholders.length], []);

  const handleStart = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!topic.trim() || loading) return;
    setLoading(true);
    setErrorText(null);
    const normalizedTopic = topic.trim();

    try {
      const created = await createCourse({
        topic: normalizedTopic,
        subject: "科学",
        grade: "小学四年级",
        duration: 40,
      });
      navigate(`/workspace/${created.id}?topic=${encodeURIComponent(normalizedTopic)}`);
    } catch {
      setErrorText("后端暂不可用，已切换到演示模式");
      navigate(`/workspace/demo?topic=${encodeURIComponent(normalizedTopic)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-sky-50">
      <header className="border-b border-white/60 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-white">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="text-xl font-semibold text-gray-900">AI 教培 Agent</span>
          </div>
          <div className="hidden items-center gap-5 text-sm text-gray-600 md:flex">
            <button type="button" className="hover:text-blue-600">
              登录
            </button>
            <button type="button" className="hover:text-blue-600">
              机构空间
            </button>
            <button type="button" className="hover:text-blue-600">
              历史项目
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-16 pt-14">
        <section className="mb-12 text-center">
          <h1 className="text-balance text-4xl font-bold text-gray-900 md:text-5xl">让 AI 成为老师的课程共创助手</h1>
          <p className="mx-auto mt-4 max-w-3xl text-lg text-gray-600">
            通过对话式头脑风暴、教学方案确认和多 Agent 协同生成，快速产出教案、课件、练习与多模态教学素材。
          </p>
        </section>

        <section className="mx-auto mb-16 max-w-3xl rounded-2xl border border-white bg-white p-8 shadow-lg">
          <h2 className="text-center text-2xl font-semibold text-gray-900">输入课程主题，开始和 AI 一起备课</h2>
          <form className="mt-6" onSubmit={handleStart}>
            <label htmlFor="topic" className="sr-only">
              课程主题输入
            </label>
            <input
              id="topic"
              aria-label="课程主题输入"
              className="w-full rounded-xl border-2 border-gray-200 px-6 py-4 text-lg focus:border-blue-500 focus:outline-none"
              placeholder={placeholder}
              value={topic}
              maxLength={80}
              onChange={(event) => setTopic(event.target.value)}
            />
            <div className="mt-2 text-right text-xs text-gray-500">{topic.length}/80</div>
            <div className="mb-6 mt-4 flex flex-wrap justify-center gap-2">
              {quickTopics.map((item) => (
                <button key={item} type="button" className="btn-chip" onClick={() => setTopic(item)}>
                  {item}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="submit" className="btn-primary flex-1" disabled={!topic.trim() || loading}>
                开始共创
              </button>
              <button type="button" className="btn-secondary flex-1">
                查看示例课程
              </button>
            </div>
            {errorText && <p className="mt-3 text-sm text-amber-700">{errorText}</p>}
          </form>
        </section>

        <section className="mb-16">
          <h3 className="mb-8 text-center text-2xl font-semibold text-gray-900">核心能力</h3>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {capabilityCards.map((card) => (
              <article key={card.title} className="card-base p-6 hover:shadow-lg">
                <div className="mb-4 w-fit rounded-xl bg-blue-100 p-3 text-blue-600">
                  <card.icon className="h-6 w-6" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900">{card.title}</h4>
                <p className="mt-2 text-gray-600">{card.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-8 text-center text-2xl font-semibold text-gray-900">示例课程</h3>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {sampleCourses.map((course) => (
              <article key={course.title} className="card-base flex flex-col p-6 hover:shadow-lg">
                <h4 className="font-semibold text-gray-900">{course.title}</h4>
                <p className="mt-1 text-sm text-gray-600">{course.subtitle}</p>
                <span className="mt-3 w-fit rounded-full bg-purple-100 px-3 py-1 text-xs text-purple-700">{course.grade}</span>
                <p className="mb-4 mt-3 text-sm text-gray-500">{course.types}</p>
                <button type="button" className="btn-outline mt-auto w-full">
                  查看生成结果
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-20 border-t border-gray-200 py-8 text-center text-sm text-gray-500">
        从课程主题到完整课程包，一站式共创生成
      </footer>
    </div>
  );
}
