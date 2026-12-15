<!-- ./src/resources/src/pages/auth/register.vue -->

<template>
  <main class="container-fluid d-flex justify-content-center align-items-center vh-100" style="width: 24rem;">
    <div class="row">
      <div class="col-12">
        <div class="card card-body border-0 bg-transparent">
          <div class="text-center mb-2">
            <img src="@/assets/images/logo.png" alt="bscode" style="max-height: 50px" />
            <h5 class="text-uppercase mt-2">Register</h5>
          </div>
          <p
            v-if="message"
            class="text-center alert py-1 mb-2"
            :class="isError ? 'alert-danger text-danger' : 'alert-success text-success'"
          >
            {{ message }}
          </p>
          <form @submit.prevent="onSubmit">
            <div class="mb-2">
              <Input id="name" v-model="form.data.name" type="text" placeholder="Enter your name..." :err="form.errors.name" focus />
            </div>
            <div class="mb-2">
              <Input id="email" v-model="form.data.email" type="email" placeholder="Enter your email..." :err="form.errors.email" />
            </div>
            <div class="mb-2">
              <InputPasswordToggle
                id="password"
                v-model="form.data.password"
                placeholder="Create password..."
                :err="form.errors.password"
              />
            </div>
            <div class="mb-2">
              <div class="d-flex">
                <InputPasswordToggle
                  id="password_confirmation"
                  v-model="form.data.password_confirmation"
                  placeholder="Confirm password..."
                  :err="form.errors.password_confirmation"
                  must
                />
                <Button
                  type="submit"
                  class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2"
                  label="Signup"
                  icon="bi bi-person-plus"
                  :disabled="processing"
                />
              </div>
            </div>
          </form>
          <div class="d-flex justify-content-between">
            <span>Already have an account?</span>
            <router-link to="/login" class="text-decoration-none">Login</router-link>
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
import Input from "@/components/Input.vue";
import InputPasswordToggle from "@/components/InputPasswordToggle.vue";
import { useGum } from "@/plugins/gum";
import { type RegisterPayload, useAuthStore } from "@/stores/auth";

useHead({ title: "Register" });

const router = useRouter();
const auth = useAuthStore();

const gum = useGum({
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
});

const form = gum.form;
const processing = form.processing;
const message = ref("");
const isError = ref(false);

const onSubmit = async () => {
  message.value = "";
  isError.value = false;

  if (form.data.password !== form.data.password_confirmation) {
    isError.value = true;
    message.value = "Password confirmation does not match";
    return;
  }

  await form.postWith({
    fetcher: (body) => auth.register(body as RegisterPayload),
    transform: (data) => ({
      name: String(data.name || "").trim(),
      email: String(data.email || "").trim(),
      password: data.password,
      password_confirmation: data.password_confirmation,
    }),
    onSuccess: async () => {
      if (auth.isAuthenticated) {
        await router.push("/");
        return;
      }

      message.value = "Registration successful. Please verify your email.";
      form.reset();
    },
    onError: (_errors, error) => {
      isError.value = true;
      message.value = error instanceof Error ? error.message : "Unable to register right now";
    },
  });
};
</script>

<style lang="scss" scoped></style>
