import { BookOpen, Clock3, FolderOpen, Library, Plus } from "lucide-react";
import type { CourseItem } from "../types/course";

type SidebarProps = {
  courses: CourseItem[];
  onOpenCourse: (courseId: string) => void;
};

const statusClassMap: Record<CourseItem["status"], string> = {
  已完成: "bg-green-100 text-green-700",
  生成中: "bg-blue-100 text-blue-700",
  方案确认: "bg-purple-100 text-purple-700",
  澄清中: "bg-orange-100 text-orange-700",
};

export default function Sidebar({ courses, onOpenCourse }: SidebarProps) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-[var(--border)] bg-white">
      <div className="border-b border-[var(--border)] p-4">
        <button
          type="button"
          className="btn-primary inline-flex w-full items-center justify-center gap-2"
          onClick={() => onOpenCourse("")}
        >
          <Plus className="h-4 w-4" /> 新建课程
        </button>
      </div>

      <nav className="space-y-1 p-4 text-sm text-[var(--text-secondary)]">
        <button type="button" className="sidebar-nav-item">
          <Clock3 className="h-4 w-4" /> 最近项目
        </button>
        <button type="button" className="sidebar-nav-item">
          <BookOpen className="h-4 w-4" /> 我的课程
        </button>
        <button type="button" className="sidebar-nav-item">
          <FolderOpen className="h-4 w-4" /> 模板中心
        </button>
        <button type="button" className="sidebar-nav-item">
          <Library className="h-4 w-4" /> 机构知识库
        </button>
      </nav>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">最近项目</p>
        <div className="space-y-2">
          {courses.map((course) => (
            <button
              key={course.id}
              type="button"
              className="w-full rounded-lg bg-gray-50 p-3 text-left transition hover:bg-gray-100"
              onClick={() => onOpenCourse(course.id)}
            >
              <p className="truncate text-sm font-medium text-gray-900">{course.name}</p>
              <p className="text-xs text-gray-600">{course.grade}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className={`rounded-full px-2 py-1 text-xs ${statusClassMap[course.status]}`}>{course.status}</span>
                <span className="text-xs text-gray-500">{course.updatedAt}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
