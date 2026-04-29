import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getProjects() {
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    return {
      projects: [],
      error: "Supabase 尚未設定，請建立 .env.local 並填入連線資訊。",
    };
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("id", { ascending: false });

  return {
    projects: data ?? [],
    error: error?.message ?? null,
  };
}
