<!-- ./src/resources/src/layouts/Layout/Footer.vue -->

<template>
  <footer class="container-fluid">
    <div class="row">
      <div class="col-12 col-sm-6 text-center text-sm-start order-last order-sm-first">
        © nexwire {{ startYear }} - {{ currentYear }} ❤️
        <a href="https://github.com/niyamulahsan" target="_blank" class="text-decoration-none">niYam</a>
      </div>
      <div class="col-12 col-sm-6 order-first order-sm-last">
        <ul class="navbar-nav flex-row flex-wrap justify-content-center justify-content-sm-end gap-2">
          <li class="nav-item"><a href="#" target="_blank" class="nav nav-link p-0 active" aria-current="page">About</a></li>
          <li class="nav-item"><a href="#" target="_blank" class="nav nav-link p-0">Support</a></li>
          <li class="nav-item"><a href="#" target="_blank" class="nav nav-link p-0">Contact Us</a></li>
        </ul>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const startYear: number = 2026;
const currentYear: number = new Date().getFullYear();
</script>

<style scoped></style>
