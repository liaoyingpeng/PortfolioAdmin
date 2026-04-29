"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import type { ProjectInput } from "@/lib/projects/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type ActionResult = {
  ok: boolean;
  message: string;
};

function normalizeText(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return text.length > 0 ? text : null;
}

function normalizeGalleryUrls(value: FormDataEntryValue | null) {
  const text = normalizeText(value);

  if (!text) {
    return null;
  }

  return text
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter(Boolean);
}

function getProjectInput(formData: FormData): ProjectInput {
  return {
    title: normalizeText(formData.get("title")) ?? "",
    subtitle: normalizeText(formData.get("subtitle")),
    description: normalizeText(formData.get("description")),
    category: normalizeText(formData.get("category")),
    image_url: normalizeText(formData.get("image_url")),
    tech_stack: normalizeText(formData.get("tech_stack")),
    demo_url: normalizeText(formData.get("demo_url")),
    gallery_urls: normalizeGalleryUrls(formData.get("gallery_urls")),
  };
}

function getClientOrThrow() {
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    throw new Error("Supabase 尚未設定，請先建立 .env.local。");
  }

  return supabase;
}

export async function createProject(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const input = getProjectInput(formData);

    if (!input.title) {
      throw new Error("請輸入專案名稱。");
    }

    const { error } = await getClientOrThrow().from("projects").insert(input);

    if (error) {
      throw error;
    }

    revalidatePath("/");
    return { ok: true, message: "作品已新增。" };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "新增失敗。",
    };
  }
}

export async function updateProject(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const id = normalizeText(formData.get("id"));
    const input = getProjectInput(formData);

    if (!id) {
      throw new Error("找不到要更新的作品 ID。");
    }

    if (!input.title) {
      throw new Error("請輸入專案名稱。");
    }

    const { error } = await getClientOrThrow()
      .from("projects")
      .update(input)
      .eq("id", id);

    if (error) {
      throw error;
    }

    revalidatePath("/");
    return { ok: true, message: "作品已更新。" };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "更新失敗。",
    };
  }
}

export async function deleteProject(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    if (!id) {
      throw new Error("找不到要刪除的作品 ID。");
    }

    const { error } = await getClientOrThrow().from("projects").delete().eq("id", id);

    if (error) {
      throw error;
    }

    revalidatePath("/");
    return { ok: true, message: "作品已刪除。" };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "刪除失敗。",
    };
  }
}
