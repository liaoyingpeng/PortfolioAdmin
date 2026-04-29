export async function requireAdmin() {
  // Reserved for future login/RBAC integration.
  return { role: "admin" as const };
}
