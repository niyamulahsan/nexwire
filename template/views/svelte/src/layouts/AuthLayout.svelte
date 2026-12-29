<script lang="ts">
import type { Snippet } from "svelte";
import { initTheme } from "@/stores/admin-ui.svelte";

let { children }: { children: Snippet } = $props();
initTheme();
</script>

{@render children()}
