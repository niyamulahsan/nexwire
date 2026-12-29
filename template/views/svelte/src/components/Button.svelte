<script lang="ts">
let { label = "", icon = "", type = "button", class: className = "", children, ...rest }: any = $props();
</script>

<button {type} class={`${className} shadow-none`.trim()} {...rest}>
  {#if children}
    {@render children()}
  {:else}
    {#if label}
      <span class={`text-capitalize${icon ? " me-1" : ""}`}>
        {label}
      </span>
    {/if}
    {#if icon}
      <span><i class={icon}></i></span>
    {/if}
  {/if}
</button>
