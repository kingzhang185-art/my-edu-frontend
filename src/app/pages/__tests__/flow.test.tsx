import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "../../../App";

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = init?.method ?? "GET";

      if (url.includes("/api/v1/courses?")) {
        return new Response(
          JSON.stringify([
            {
              id: "1",
              topic: "认识人民币",
              grade: "小学二年级",
              stage: "clarifying",
              updated_at: "2026-03-08T10:00:00Z",
            },
          ]),
          { status: 200 },
        );
      }

      if (url.endsWith("/api/v1/courses") && method === "POST") {
        return new Response(
          JSON.stringify({
            id: "1",
            topic: "认识人民币",
            subject: "数学",
            grade: "小学二年级",
            duration: 40,
            stage: "draft",
            selected_option_id: null,
          }),
          { status: 201 },
        );
      }

      if (url.endsWith("/api/v1/courses/1/messages")) {
        return new Response(JSON.stringify({ items: [] }), { status: 200 });
      }

      if (url.endsWith("/api/v1/courses/1") && method === "GET") {
        return new Response(
          JSON.stringify({
            id: "1",
            topic: "认识人民币",
            subject: "数学",
            grade: "小学二年级",
            duration: 40,
            stage: "clarifying",
            selected_option_id: null,
          }),
          { status: 200 },
        );
      }

      if (url.endsWith("/api/v1/courses/1/chat") && method === "POST") {
        return new Response(
          JSON.stringify({
            assistant_reply: "好的，我来帮您完善这节课。",
            next_question: "希望课堂更偏互动还是讲解？",
          }),
          { status: 200 },
        );
      }

      if (url.endsWith("/api/v1/courses/1/plan-options") && method === "POST") {
        return new Response(
          JSON.stringify({
            items: [
              { id: "option_1", label: "讲练结合" },
              { id: "option_2", label: "游戏互动" },
              { id: "option_3", label: "探究式" },
            ],
          }),
          { status: 200 },
        );
      }

      if (url.endsWith("/api/v1/courses/1/confirm-plan") && method === "POST") {
        return new Response(
          JSON.stringify({
            id: "1",
            topic: "认识人民币",
            subject: "数学",
            grade: "小学二年级",
            duration: 40,
            stage: "plan_confirmed",
            selected_option_id: "option_2",
          }),
          { status: 200 },
        );
      }

      if (url.endsWith("/api/v1/courses/1/generate-lesson-plan") && method === "POST") {
        return new Response(JSON.stringify({ task_id: "task_1" }), { status: 202 });
      }

      if (url.endsWith("/api/v1/tasks/task_1")) {
        return new Response(
          JSON.stringify({
            task_id: "task_1",
            course_id: "1",
            status: "success",
            progress_key: "task:progress:task_1",
          }),
          { status: 200 },
        );
      }

      if (url.endsWith("/api/v1/courses/1/deliverables/latest")) {
        return new Response(
          JSON.stringify({
            course_id: "1",
            lesson_plan: {
              meta: { topic: "认识人民币" },
              objectives: ["认识人民币面额", "能进行简单金额换算"],
              key_points: ["面额识别"],
              difficulty: "金额换算",
              timeline: [{ phase: "导入", minutes: 5 }],
              exercises: ["课堂练习题"],
              board_plan: "板书结构",
            },
          }),
          { status: 200 },
        );
      }

      if (url.endsWith("/api/v1/courses/1/export") && method === "POST") {
        return new Response(
          JSON.stringify({
            export_id: "exp_1",
            download_url: "https://example.com/exports/exp_1.pdf",
          }),
          { status: 202 },
        );
      }

      return new Response(
        JSON.stringify({
          error: { code: "not_mocked", message: `unhandled mock request: ${method} ${url}` },
        }),
        { status: 500 },
      );
    }),
  );

  window.history.pushState({}, "", "/");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Frontend revamp flow", () => {
  it("renders redesigned home with hero and quick topic chips", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "让 AI 成为老师的课程共创助手" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "学科辅导" }));

    expect(screen.getByLabelText("课程主题输入")).toHaveValue("学科辅导");
  });

  it("navigates to workspace and loads backend course data", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("课程主题输入"), "认识人民币");
    await user.click(screen.getByRole("button", { name: "开始共创" }));

    expect(await screen.findByRole("heading", { name: "课程共创工作台" })).toBeInTheDocument();
    expect((await screen.findAllByText("认识人民币")).length).toBeGreaterThan(0);
  });

  it("supports selecting a plan option and opens result page", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("课程主题输入"), "植物的蒸腾作用");
    await user.click(screen.getByRole("button", { name: "开始共创" }));
    await screen.findByRole("heading", { name: "课程共创工作台" });

    await user.type(screen.getByPlaceholderText("补充你的要求，或让 AI 继续细化这节课"), "四年级，40分钟，偏实验");
    await user.click(screen.getByRole("button", { name: "发送" }));

    await user.click(await screen.findByRole("button", { name: /方案 B: 游戏互动/ }));
    expect(await screen.findByText(/您已选择方案 B: 游戏互动/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "查看结果" }));
    expect(await screen.findByRole("heading", { name: "生成内容" })).toBeInTheDocument();
  });
});
