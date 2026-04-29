"use client";

import { FormEvent, useMemo, useRef, useState, useTransition } from "react";
import { createProject, deleteProject, updateProject } from "@/app/actions";
import type { Project } from "@/lib/projects/types";

type Props = {
  projects: Project[];
  initialError: string | null;
  isConfigured: boolean;
};

const emptyProject: Project = {
  id: 0,
  title: "",
  subtitle: "",
  description: "",
  image_url: "",
  tech_stack: "",
  demo_url: "",
  category: "",
  gallery_urls: null,
};

function galleryText(project: Project) {
  return project.gallery_urls?.join("\n") ?? "";
}

export function AdminDashboard({ projects, initialError, isConfigured }: Props) {
  const [selected, setSelected] = useState<Project>(emptyProject);
  const [message, setMessage] = useState(initialError ?? "");
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const isEditing = Boolean(selected.id);
  const projectCount = projects.length;
  const latestProject = useMemo(() => projects[0]?.title ?? "-", [projects]);

  function resetForm() {
    setSelected(emptyProject);
    formRef.current?.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    if (selected.id) {
      formData.set("id", String(selected.id));
    }

    startTransition(async () => {
      const result = selected.id
        ? await updateProject(formData)
        : await createProject(formData);

      setMessage(result.message);

      if (result.ok) {
        resetForm();
      }
    });
  }

  function handleDelete(project: Project) {
    const confirmed = window.confirm(`確定要刪除「${project.title}」嗎？`);

    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteProject(String(project.id));
      setMessage(result.message);

      if (selected.id === project.id) {
        resetForm();
      }
    });
  }

  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <aside className="border-b border-neutral-200 bg-neutral-950 px-6 py-6 text-white lg:border-b-0 lg:border-r">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-neutral-400">
              Portfolio Admin
            </p>
            <h1 className="mt-3 text-2xl font-semibold">作品管理</h1>
          </div>

          <nav className="mt-10 space-y-2 text-sm">
            <a
              className="block border border-white bg-white px-3 py-2 font-medium text-neutral-950"
              href="#projects"
            >
              作品列表
            </a>
            <a
              className="block border border-neutral-700 px-3 py-2 text-neutral-300"
              href="#editor"
            >
              新增 / 編輯
            </a>
          </nav>

          <div className="mt-10 border border-neutral-800 p-4 text-sm text-neutral-300">
            <p className="text-neutral-500">連線狀態</p>
            <p className="mt-2 font-medium text-white">
              {isConfigured ? "Supabase 已設定" : "等待 .env.local"}
            </p>
          </div>
        </aside>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <section className="grid gap-3 border-b border-neutral-200 pb-6 md:grid-cols-3">
            <div className="border border-neutral-200 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                Total Projects
              </p>
              <p className="mt-2 text-3xl font-semibold">{projectCount}</p>
            </div>
            <div className="border border-neutral-200 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                Latest Project
              </p>
              <p className="mt-3 text-base font-medium">{latestProject}</p>
            </div>
            <div className="border border-neutral-200 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                Mode
              </p>
              <p className="mt-3 text-base font-medium">
                {isEditing ? "編輯既有作品" : "新增作品"}
              </p>
            </div>
          </section>

          {message ? (
            <div
              className="mt-6 border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm text-neutral-800"
              role="status"
            >
              {message}
            </div>
          ) : null}

          {!isConfigured ? (
            <section className="mt-6 border border-neutral-300 bg-neutral-50 p-5 text-sm leading-7 text-neutral-800">
              <p className="font-semibold text-neutral-950">Supabase 尚未連線</p>
              <p className="mt-2">
                請依照 `.env.example` 建立 `.env.local`，並在 Supabase SQL Editor
                執行 `supabase/schema.sql`。
              </p>
            </section>
          ) : null}

          <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_420px]">
            <section id="projects" className="min-w-0">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">目前作品</h2>
                <button
                  className="border border-neutral-950 px-3 py-2 text-sm font-medium hover:bg-neutral-950 hover:text-white"
                  onClick={resetForm}
                  type="button"
                >
                  新增作品
                </button>
              </div>

              <div className="overflow-hidden border border-neutral-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse text-left text-sm">
                    <thead className="bg-neutral-100 text-xs uppercase tracking-[0.14em] text-neutral-500">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">專案名稱</th>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">分類</th>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">年份</th>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">更新</th>
                        <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {projects.map((project) => (
                        <tr key={project.id} className="align-top hover:bg-neutral-50">
                          <td className="px-4 py-4">
                            <p className="font-medium text-neutral-950">{project.title}</p>
                            <p className="mt-1 line-clamp-2 max-w-md text-neutral-500">
                              {project.description || project.subtitle || "尚未填寫簡介"}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-neutral-700">
                            {project.category || "-"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-neutral-700">
                            {project.tech_stack || "-"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-neutral-700">
                            #{project.id}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-right">
                            <button
                              className="mr-2 border border-neutral-300 px-3 py-2 hover:border-neutral-950"
                              onClick={() => setSelected(project)}
                              type="button"
                            >
                              編輯
                            </button>
                            <button
                              className="border border-neutral-950 bg-neutral-950 px-3 py-2 text-white hover:bg-white hover:text-neutral-950"
                              disabled={isPending}
                              onClick={() => handleDelete(project)}
                              type="button"
                            >
                              刪除
                            </button>
                          </td>
                        </tr>
                      ))}
                      {projects.length === 0 ? (
                        <tr>
                          <td className="px-4 py-10 text-center text-neutral-500" colSpan={5}>
                            目前沒有作品資料。
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section id="editor" className="border border-neutral-200 p-5">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">
                    {isEditing ? "編輯作品" : "新增作品"}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500">
                    所有欄位會寫入你現有的 Supabase `projects` 表。
                  </p>
                </div>
                {isEditing ? (
                  <button
                    className="border border-neutral-300 px-3 py-2 text-sm hover:border-neutral-950"
                    onClick={resetForm}
                    type="button"
                  >
                    清除
                  </button>
                ) : null}
              </div>

              <form
                key={selected.id || "new-project"}
                ref={formRef}
                className="space-y-4"
                onSubmit={handleSubmit}
              >
                <Field label="專案名稱" name="title" required value={selected.title} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="分類" name="category" value={selected.category} />
                  <Field label="技術 / 工具" name="tech_stack" value={selected.tech_stack} />
                </div>
                <Field label="副標題" name="subtitle" textarea value={selected.subtitle} />
                <Field label="簡介" name="description" textarea value={selected.description} />
                <Field label="圖片網址" name="image_url" type="url" value={selected.image_url} />
                <Field label="Demo 連結" name="demo_url" type="url" value={selected.demo_url} />
                <Field
                  label="作品圖片集網址"
                  name="gallery_urls"
                  rows={7}
                  textarea
                  value={galleryText(selected)}
                />

                <button
                  className="w-full border border-neutral-950 bg-neutral-950 px-4 py-3 text-sm font-semibold text-white hover:bg-white hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isPending}
                  type="submit"
                >
                  {isPending ? "處理中..." : isEditing ? "儲存變更" : "新增作品"}
                </button>
              </form>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

type FieldProps = {
  label: string;
  name: keyof Project | "gallery_urls";
  required?: boolean;
  rows?: number;
  textarea?: boolean;
  type?: string;
  value: number | string | null;
};

function Field({
  label,
  name,
  required = false,
  rows = 4,
  textarea = false,
  type = "text",
  value,
}: FieldProps) {
  const commonClass =
    "mt-2 w-full border border-neutral-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-neutral-950";

  return (
    <label className="block text-sm font-medium text-neutral-800">
      {label}
      {textarea ? (
        <textarea
          className={commonClass}
          defaultValue={value ?? ""}
          name={name}
          required={required}
          rows={rows}
        />
      ) : (
        <input
          className={commonClass}
          defaultValue={value ?? ""}
          min={type === "number" ? 1900 : undefined}
          name={name}
          required={required}
          type={type}
        />
      )}
    </label>
  );
}
