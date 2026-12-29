<script lang="ts">
let { size = "3rem", text = "", textsize = "", class: className = "", ...rest }: any = $props();
</script>

<div class={`h-100 ${className}`.trim()} {...rest}>
  <div class="h-100 d-flex align-items-center justify-content-center">
    <div class="spinner-grow" style={`width:${size};height:${size}`} role="status">
      <span class="visually-hidden">Loading...</span>
    </div>
    <div class="fw-bold ms-2">
      {#if text}
        <span class={textsize} style={textsize ? `font-size:${textsize}` : undefined}>{text}</span>
      {:else}
        <span>Loading...</span>
      {/if}
    </div>
  </div>
</div>
