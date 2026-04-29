import { AdminDashboard } from "@/components/AdminDashboard";
import { getProjects } from "@/lib/projects/queries";
import { getSupabaseConfigStatus } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ projects, error }, config] = await Promise.all([
    getProjects(),
    Promise.resolve(getSupabaseConfigStatus()),
  ]);

  return (
    <AdminDashboard
      initialError={error}
      isConfigured={config.hasUrl && config.hasKey}
      projects={projects}
    />
  );
}
