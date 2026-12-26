import { Navigate } from "react-router-dom";
import { useMe } from "@/hooks/useMe";
import { PageLoader } from "@/components/AppShell";

// Gates signed-in pages. On the static CDN build (no backend) the /auth/me call fails,
// so we treat a hard network error the same as signed-out — never a blank page.
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { data: me, isLoading, isError } = useMe();
  if (isLoading) return <PageLoader label="Checking your session" />;
  if (isError || me === null) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
