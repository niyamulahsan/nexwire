<!-- ./src/resources/src/pages/auth/resetPassword.vue -->

<template>
  <main class="container-fluid d-flex justify-content-center align-items-center vh-100" style="width: 24rem;">
    <div class="row">
      <div class="col-12">
        <div class="card card-body border-0 bg-transparent">
          <div class="text-center mb-2">
            <img src="@/assets/images/logo.png" alt="nexwire" style="max-height: 50px" />
            <h5 class="text-uppercase mt-2">Reset Password</h5>
          </div>
          <p
            v-if="message"
            class="text-center alert py-1 mb-2"
            :class="isError ? 'alert-danger text-danger' : 'alert-success text-success'"
          >
            {{ message }}
          </p>
          <form id="formAuthentication" :class="{ 'pe-none opacity-50': !isLinkValid }" @submit.prevent="onSubmit">
            <div class="mb-2">
              <InputPasswordToggle id="password" v-model="form.data.password" placeholder="New password..." :err="form.errors.password" />
            </div>
            <div class="mb-2">
              <div class="d-flex">
                <InputPasswordToggle
                  id="password_confirmation"
                  v-model="form.data.password_confirmation"
                  placeholder="Confirm password..."
                  :err="form.errors.password_confirmation"
                />
                <Button
                  type="submit"
                  label="Reset"
                  class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2"
                  icon="bi bi-key"
                  :disabled="processing"
                />
              </div>
            </div>
          </form>
          <div class="text-start">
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
import { useRoute, useRouter } from "vue-router";
import Button from "@/components/Button.vue";
import InputPasswordToggle from "@/components/InputPasswordToggle.vue";
import { useGum } from "@/plugins/gum";
import { type ResetPayload, useAuthStore } from "@/stores/auth";

useHead({ title: "Reset Password" });

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const email = String(route.query.email || "");
const token = String(route.query.token || "");

const gum = useGum({
  email,
  token,
  password: "",
  password_confirmation: "",
});

const form = gum.form;
const processing = form.processing;
const isLinkValid = !!(token && email);
const message = ref(isLinkValid ? "Set your new password" : "Invalid reset link. Request a new one.");
const isError = ref(!isLinkValid);

const onSubmit = async () => {
  if (!isLinkValid) return;

  message.value = "";
  isError.value = false;

  if (form.data.password !== form.data.password_confirmation) {
    isError.value = true;
    message.value = "Password confirmation does not match";
    return;
  }

  await form.postWith({
    fetcher: (body) => auth.resetPassword(body as ResetPayload),
    transform: (data) => ({
      email: String(data.email || "").trim(),
      token: String(data.token || "").trim(),
      password: data.password,
      password_confirmation: data.password_confirmation,
    }),
    onSuccess: (res) => {
      isError.value = false;
      message.value = String(res.data || "Password reset successfully");
      void router.push("/login");
    },
    onError: (_errors, error) => {
      isError.value = true;
      message.value = error instanceof Error ? error.message : "Failed to reset password";
    },
  });
};
</script>

<style lang="scss" scoped></style>
