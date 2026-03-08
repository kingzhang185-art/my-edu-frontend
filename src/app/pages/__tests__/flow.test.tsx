import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import App from "../../../App";

beforeEach(() => {
  window.history.pushState({}, "", "/");
});

afterEach(() => {
  cleanup();
});

describe("Frontend revamp flow", () => {
  it("renders redesigned home with hero and quick topic chips", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "让 AI 成为老师的课程共创助手" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "学科辅导" }));

    expect(screen.getByLabelText("课程主题输入")).toHaveValue("学科辅导");
  });

  it("navigates to workspace and shows AI welcome seeded by topic", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("课程主题输入"), "认识人民币");
    await user.click(screen.getByRole("button", { name: "开始共创" }));

    expect(await screen.findByRole("heading", { name: "课程共创工作台" })).toBeInTheDocument();
    expect(await screen.findByText(/您好！我看到您想创建关于/)).toBeInTheDocument();
  });

  it("supports selecting a plan option and opens result page", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("课程主题输入"), "植物的蒸腾作用");
    await user.click(screen.getByRole("button", { name: "开始共创" }));
    await screen.findByRole("heading", { name: "课程共创工作台" });

    await user.type(screen.getByPlaceholderText("补充你的要求，或让 AI 继续细化这节课"), "四年级，40分钟，偏实验");
    await user.click(screen.getByRole("button", { name: "发送" }));

    await user.click(await screen.findByRole("button", { name: /方案 B: 趣味互动型/ }));
    expect(await screen.findByText(/您已选择方案 B: 趣味互动型/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "查看结果" }));
    expect(await screen.findByRole("heading", { name: "生成内容" })).toBeInTheDocument();
  });
});
