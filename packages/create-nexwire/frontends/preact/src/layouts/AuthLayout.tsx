import type { ComponentChildren } from "preact";
import { useEffect } from "preact/hooks";
import { initTheme } from "@/stores/admin-ui";

export default function AuthLayout({ children }: { children?: ComponentChildren }) {
  useEffect(() => {
    initTheme();
  }, []);
  return <>{children}</>;
}
