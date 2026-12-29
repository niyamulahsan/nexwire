<script lang="ts">
let { label = "", icon = "", to = "#", class: className = "", children, ...rest }: any = $props();
</script>

<a href={String(to ?? "#")} class={`d-flex align-items-center ${className}`.trim()} {...rest}>
  {#if children}
    {@render children()}
  {:else}
    {#if label}
      <span class={`text-capitalize${icon ? " me-1" : ""}`}>{label}</span>
    {/if}
    {#if icon}
      <span><i class={icon}></i></span>
    {/if}
  {/if}
</a>
