import { afterEach, describe, expect, it, vi } from "vitest";

import { createCourse, listCourses, listMessages, regenerateDeliverableSection, updateCourse } from "./api";

describe("api client base url", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("uses backend default port 8008 when VITE_API_BASE_URL is not configured", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "1",
          topic: "测试课程",
          subject: "科学",
          grade: "小学四年级",
          duration: 40,
          stage: "draft",
        }),
        { status: 201 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await createCourse({
      topic: "测试课程",
      subject: "科学",
      grade: "小学四年级",
      duration: 40,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8008/api/v1/courses",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("requests course list from backend api", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([{ id: "1", topic: "测试", grade: "四年级", stage: "draft", updated_at: new Date().toISOString() }]), {
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await listCourses(10);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8008/api/v1/courses?limit=10",
      expect.any(Object),
    );
  });

  it("requests message history from backend api", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: [] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await listMessages("123");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8008/api/v1/courses/123/messages",
      expect.any(Object),
    );
  });

  it("updates course through backend api", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "1",
          topic: "新课题",
          subject: "数学",
          grade: "四年级",
          duration: 40,
          stage: "draft",
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await updateCourse("1", { topic: "新课题" });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8008/api/v1/courses/1",
      expect.objectContaining({ method: "PATCH" }),
    );
  });

  it("regenerates deliverable section through backend api", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ course_id: "1", lesson_plan: {} }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await regenerateDeliverableSection("1", "timeline");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8008/api/v1/courses/1/deliverables/timeline/regenerate",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
