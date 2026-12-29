<script lang="ts">
  import Pagebar from "@/components/Pagebar.svelte";
  import "./index.scss";

  if (typeof document !== "undefined") document.title = "Dashboard | nexwire";
</script>

<Pagebar title="Dashboard" />

<div class="container-fluid p-0">
  <div class="row g-2 mb-2">
    <div class="col-12 col-md-4">
      <div class="placeholder-card shadow-sm"></div>
    </div>
    <div class="col-12 col-md-4">
      <div class="placeholder-card shadow-sm"></div>
    </div>
    <div class="col-12 col-md-4">
      <div class="placeholder-card shadow-sm"></div>
    </div>
    <div class="col-12">
      <div class="placeholder-panel shadow-sm"></div>
    </div>
  </div>
</div>
