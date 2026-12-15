<!-- ./src/resources/src/pages/auth/verifyEmail.vue -->

<template>
  <!-- <div class="container position-absolute start-50 top-50 translate-middle">
    <div class="auth col-12 col-sm-9 col-md-7 col-lg-5 col-xl-4 mx-auto py-5">
      <div class="card card-body border-0">
        <div class="d-block mb-2 text-center">
          <img src="@/assets/images/logo.png" alt="nexwire" style="max-height: 60px" />
        </div>
        <h4 class="text-center">Email Verification</h4>
        <p v-if="message" class="text-center alert py-2 mt-2" :class="isError ? 'alert-danger text-danger' : 'alert-success text-success'">
          {{ message }}
        </p>
        <div class="text-center mt-2">
          <router-link to="/login">
            <span>Back to login</span>
          </router-link>
        </div>
      </div>
    </div>
  </div> -->

  <main class="container-fluid d-flex justify-content-center align-items-center vh-100">
    <div class="row">
      <div class="col-12">
        <div class="card card-body border-0 bg-transparent">
          <div class="d-flex align-items-center justify-content-between mb-3 gap-2">
            <img src="@/assets/images/logo.png" alt="bscode" style="max-height: 50px" />
            <h5 class="text-center text-uppercase m-0">Email Verification</h5>
          </div>
          <p
            v-if="message"
            class="text-center alert py-1 mb-2"
            :class="isError ? 'alert-danger text-danger' : 'alert-success text-success'"
          >
            {{ message }}
          </p>
          <div class="text-center">
            <router-link to="/login" class="nav nav-link p-0">
              <i class="bi bi-chevron-left"></i>
              <span class="text-decoration-none">Back to login</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { useHead } from "@unhead/vue";
import { ref } from "vue";
import { useRoute } from "vue-router";
import { useGum } from "@/plugins/gum";
import { useAuthStore } from "@/stores/auth";

useHead({ title: "Verify Email" });

const route = useRoute();
const auth = useAuthStore();

const email = String(route.query.email || "").trim();
const token = String(route.query.token || "").trim();
const message = ref("Verifying your email...");
const isError = ref(false);

const gum = useGum();

const verify = async () => {
  if (!email || !token) {
    isError.value = true;
    message.value = "Invalid verification link. Please request a new one.";
    return;
  }

  await gum.postWith({
    fetcher: () => auth.verifyEmail({ email, token }),
    onSuccess: (res) => {
      isError.value = false;
      message.value = String(res.data || "Email verified successfully. You can now login.");
    },
    onError: (_errors, error) => {
      isError.value = true;
      message.value = error instanceof Error ? error.message : "Failed to verify email";
    },
  });
};

void verify();
</script>

<style lang="scss" scoped></style>
