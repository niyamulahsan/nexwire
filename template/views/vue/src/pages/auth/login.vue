<!-- ./src/resources/src/pages/auth/login.vue -->

<template>
  <main class="container-fluid d-flex justify-content-center align-items-center vh-100" style="width: 24rem;">
    <div class="row">
      <div class="col-12">
        <div class="card card-body border-0 bg-transparent">
          <div class="text-center mb-2">
            <img src="@/assets/images/logo.png" alt="logo" style="max-height: 50px" />
            <h5 class="text-uppercase mt-2">Login</h5>
          </div>
          <p v-if="errorMessage" class="text-center alert alert-danger text-danger py-1 mb-2">
            {{ errorMessage }}
          </p>
          <form @submit.prevent="onSubmit">
            <div class="mb-2">
              <Input id="email" v-model="form.data.email" type="email" placeholder="Enter your email..." focus />
            </div>
            <div class="d-flex mb-2">
              <InputPasswordToggle id="password" v-model="form.data.password" placeholder="Enter your password..." />
              <Button
                type="submit"
                class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2 align-items-start"
                label="Login"
                icon="bi bi-box-arrow-in-right"
                :disabled="processing"
              />
            </div>
            <div class="mb-2">
              <Checkbox id="remember-me" v-model="form.data.remember" label="Remember me" />
            </div>
          </form>
          <div class="d-flex justify-content-between">
            <router-link to="/forget-password" class="text-decoration-none">Forget Password?</router-link>
            <router-link to="/register" class="text-decoration-none">Register</router-link>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { useHead } from "@unhead/vue";
import { ref } from "vue";
import { useRouter } from "vue-router";
import Button from "@/components/Button.vue";
import Checkbox from "@/components/Checkbox.vue";
import Input from "@/components/Input.vue";
import InputPasswordToggle from "@/components/InputPasswordToggle.vue";
import { useGum } from "@/plugins/gum";
import { type LoginPayload, useAuthStore } from "@/stores/auth";

useHead({ title: "Login" });

const router = useRouter();
const auth = useAuthStore();
const errorMessage = ref("");

const gum = useGum({
  email: "",
  password: "",
  remember: false,
});

const form = gum.form;
const processing = form.processing;

const onSubmit = async () => {
  errorMessage.value = "";
  await form.postWith({
    fetcher: (body) => auth.login(body as LoginPayload),
    transform: (data) => ({
      email: String(data.email || "").trim(),
      password: data.password,
      remember: !!data.remember,
    }),
    onSuccess: async () => {
      form.reset("password");
      await router.push("/");
    },
    onError: (_errors, error) => {
      errorMessage.value = error instanceof Error ? error.message : "Unable to login right now";
      form.reset("password");
    },
  });
};
</script>

<style lang="scss" scoped></style>
