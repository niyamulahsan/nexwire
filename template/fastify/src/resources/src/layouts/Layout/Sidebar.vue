<!-- ./src/layouts/Layout/Sidebar.vue -->

<template>
  <aside class="offcanvas-lg offcanvas-start" id="appSidebar" tabindex="-1" aria-labelledby="sidebarLabel">
    <button
      type="button"
      class="sidebar-toggle card card-body rounded-circle position-absolute top-0 end-0 d-lg-none"
      data-bs-dismiss="offcanvas"
      data-bs-target="#appSidebar"
      aria-label="Close sidebar"
    >
      <i class="bi bi-chevron-left fw-bold"></i>
    </button>

    <div class="offcanvas-header app-sidebar-brand">
      <router-link class="text-decoration-none fw-semibold" id="sidebarLabel" to="/">
        <img src="@/assets/images/logo.png" class="img-fluid" width="180" alt="logo">
      </router-link>
    </div>
    <div class="offcanvas-body p-0">
      <nav class="app-sidebar-nav w-100">
        <div id="accordion-sidebar" class="accordion accordion-flush">
          <ul class="list-group px-3">
            <li class="split-label"><span class="text-uppercase">Home</span></li>

            <li class="list-group-item" :class="{ active: isActive('/') }">
              <router-link to="/">
                <div class="menu-icon"><i class="bi bi-house"></i></div>
                <span>Dashboard</span>
              </router-link>
            </li>

            <li class="split-label"><span class="text-uppercase">Pages</span></li>

            <li class="list-group-item accordion-item">
              <a
                class="collapsed"
                data-bs-toggle="collapse"
                data-bs-target="#menu-auth"
                aria-expanded="false"
                href="#menu-auth"
                role="button"
              >
                <div class="menu-icon"><i class="bi bi-shield-check"></i></div>
                <span>Content</span>
              </a>
              <ul id="menu-auth" class="accordion-collapse collapse" data-bs-parent="#accordion-sidebar">
                <li class="list-group-item">
                  <a href="#"><span>Posts</span></a>
                </li>
                <li class="list-group-item">
                  <a href="#"><span>Pages</span></a>
                </li>
                <li class="list-group-item accordion-item">
                  <a
                    class="collapsed"
                    data-bs-toggle="collapse"
                    data-bs-target="#menu-media"
                    aria-expanded="false"
                    href="#menu-media"
                    role="button"
                  >
                    <span>Media</span>
                  </a>
                  <ul id="menu-media" class="accordion-collapse collapse">
                    <li class="list-group-item">
                      <a href="#"><span>Images</span></a>
                    </li>
                    <li class="list-group-item">
                      <a href="#"><span>Audios</span></a>
                    </li>
                    <li class="list-group-item accordion-item">
                      <a
                        class="collapsed"
                        data-bs-toggle="collapse"
                        data-bs-target="#menu-settings"
                        aria-expanded="false"
                        href="#menu-settings"
                        role="button"
                      >
                        <span>Settings</span>
                      </a>
                      <ul id="menu-settings" class="accordion-collapse collapse">
                        <li class="list-group-item">
                          <a href="#"><span>Users</span></a>
                        </li>
                        <li class="list-group-item">
                          <a href="#"><span>Role</span></a>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </li>
              </ul>
            </li>
            <li class="list-group-item">
              <a href="#">
                <div class="menu-icon"><i class="bi bi-chat"></i></div>
                <span>Comments</span>
              </a>
            </li>
            <li class="list-group-item">
              <a href="#">
                <div class="menu-icon"><i class="bi bi-gear"></i></div>
                <span>Tools</span>
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useAdminUiStore } from "@/stores/admin-ui";

defineProps<{ onToggleSidebar: () => void }>();

const ui = useAdminUiStore();
const route = useRoute();

function isActive(path: string) {
  return route.path === path;
}

onMounted(() => ui.initSidebarCollapsePersistence());
onBeforeUnmount(() => ui.cleanupSidebarCollapsePersistence());
</script>
