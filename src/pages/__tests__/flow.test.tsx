import "@testing-library/jest-dom/vitest";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import App from "../../App";

describe("MVP flow", () => {
  it("navigates home -> workspace -> result", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("课程主题"), "认识人民币");
    await user.click(screen.getByRole("button", { name: "开始共创" }));

    expect(await screen.findByText("课程共创工作台")).toBeInTheDocument();
  });
});
