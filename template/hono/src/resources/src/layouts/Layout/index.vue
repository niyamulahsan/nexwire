<!-- ./src/layouts/Layout/index.vue -->

<template>
  <div class="wrapper" id="appWrapper" :class="{ 'sidebar-collapsed': ui.sidebarCollapsed }">
    <Sidebar :on-toggle-sidebar="ui.toggleSidebar" />

    <div class="app-main">
      <Header
        :theme-mode="ui.themeMode"
        :sidebar-collapsed="ui.sidebarCollapsed"
        :on-logout="logout"
        :on-toggle-sidebar="ui.toggleSidebar"
        :on-toggle-theme="ui.toggleTheme"
      />
      <main>
        <router-view />
      </main>

      <Footer />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import Footer from "@/layouts/Layout/Footer.vue";
import Header from "@/layouts/Layout/Header.vue";
import Sidebar from "@/layouts/Layout/Sidebar.vue";
import { useAdminUiStore } from "@/stores/admin-ui";
import { useAuthStore } from "@/stores/auth";

const ui = useAdminUiStore();
const auth = useAuthStore();
const router = useRouter();

async function logout() {
  await auth.logout();
  await router.push("/login");
}

onMounted(() => {
  ui.initTheme();
});
</script>
