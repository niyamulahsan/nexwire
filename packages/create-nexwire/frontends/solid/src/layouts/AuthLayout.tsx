import type { ParentProps } from "solid-js";
import { initTheme } from "@/stores/admin-ui";

export default function AuthLayout(props: ParentProps) {
  initTheme();
  return <>{props.children}</>;
}
