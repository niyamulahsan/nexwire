<script lang="ts">
let {
  navigate,
  isOptions = true,
  option = [],
  selectedoption = undefined
}: {
  navigate: (overrides?: { page?: number; size?: string | number; search?: string }) => void;
  isOptions?: boolean;
  option?: Array<string | number>;
  selectedoption?: string | number;
} = $props();
</script>

<div class={`d-flex align-items-center justify-content-center justify-content-md-start mb-2 mb-md-0 ${isOptions ? "" : "d-none"}`.trim()}>
  Show
  <select
    value={selectedoption ?? ""}
    class="form-select shadow-none w-auto mx-2"
    onchange={(e: any) => {
      const target = e.currentTarget as HTMLSelectElement;
      const val = target.options[target.selectedIndex]?.value;
      navigate({ size: val });
    }}
  >
    {#each option || [] as val}
      <option value={val}>{val}</option>
    {/each}
  </select>
  entries
</div>
