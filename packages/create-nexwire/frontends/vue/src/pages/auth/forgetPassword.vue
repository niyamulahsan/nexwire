<!-- ./src/resources/src/pages/auth/forgetPassword.vue -->

<template>
  <main class="container-fluid d-flex justify-content-center align-items-center vh-100" style="width: 24rem;">
    <div class="row">
      <div class="col-12">
        <div class="card card-body border-0 bg-transparent">
          <div class="text-center mb-2">
            <img src="@/assets/images/logo.png" alt="nexwire" style="max-height: 50px" />
            <h5 class="text-uppercase mt-2">Forget Password</h5>
          </div>
          <p
            v-if="message"
            class="text-center alert py-1 mb-2"
            :class="isError ? 'alert-danger text-danger' : 'alert-success text-success'"
          >
            {{ message }}
          </p>
          <form id="formAuthentication" @submit.prevent="onSubmit">
            <div class="d-flex mb-2">
              <Input type="email" id="email" v-model="form.data.email" placeholder="Enter your email..." focus />
              <Button
                type="submit"
                label="Link"
                class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2"
                icon="bi bi-send"
                :disabled="processing"
              />
            </div>
          </form>
          <div class="text-start">
            <router-link to="/login" class="text-decoration-none">
              <i class="bi bi-chevron-left"></i>
              <span>Back to login</span>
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
import Button from "@/components/Button.vue";
import Input from "@/components/Input.vue";
import { useGum } from "@/plugins/gum";
import { type ForgotPayload, useAuthStore } from "@/stores/auth";

useHead({ title: "Forget Password" });

const auth = useAuthStore();
const gum = useGum({ email: "" });
const form = gum.form;
const processing = form.processing;
const message = ref("");
const isError = ref(false);

const onSubmit = async () => {
  message.value = "";
  isError.value = false;
  await form.postWith({
    fetcher: (body) => auth.forgotPassword(body as ForgotPayload),
    transform: (data) => ({
      email: String(data.email || "").trim(),
    }),
    onSuccess: (res) => {
      isError.value = false;
      message.value = String(res.data || "If this email exists, a reset link has been sent");
      form.reset();
    },
    onError: (_errors, error) => {
      isError.value = true;
      message.value = error instanceof Error ? error.message : "Failed to process request";
    },
  });
};
</script>

<style lang="scss" scoped></style>
