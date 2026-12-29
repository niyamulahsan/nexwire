import { useNavigate } from "@solidjs/router";
import { createSignal } from "solid-js";
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import { useGum } from "@/plugins/gum";
import { isAuthenticated, type RegisterPayload, useAuthStore } from "@/stores/auth";

export default function Register() {
  const navigate = useNavigate();
  const auth = useAuthStore();
  const [message, setMessage] = createSignal("");
  const [isError, setIsError] = createSignal(false);

  const gum = useGum({ name: "", email: "", password: "", password_confirmation: "" });
  const form = (gum as any).form;

  const onSubmit = async (e: Event) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);
    if (form.data.password !== form.data.password_confirmation) {
      setIsError(true);
      setMessage("Password confirmation does not match");
      return;
    }
    await form.postWith({
      fetcher: (body: any) => auth.register(body as RegisterPayload),
      transform: (data: any) => ({
        name: String(data.name || "").trim(),
        email: String(data.email || "").trim(),
        password: data.password,
        password_confirmation: data.password_confirmation
      }),
      onSuccess: async () => {
        if (isAuthenticated()) {
          navigate("/");
          return;
        }
        setMessage("Registration successful. Please verify your email.");
        form.reset();
      },
      onError: (_errors: any, error: any) => {
        setIsError(true);
        setMessage(error instanceof Error ? error.message : "Unable to register right now");
      }
    });
  };

  return (
    <main class="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div class="row">
        <div class="col-12">
          <div class="card card-body border-0 bg-transparent">
            <div class="text-center mb-2">
              <img src={logo} alt="bscode" style={{ "max-height": "50px" }} />
              <h5 class="text-uppercase mt-2">Register</h5>
            </div>
            {message() ? (
              <p class={`text-center alert py-1 mb-2 ${isError() ? "alert-danger text-danger" : "alert-success text-success"}`}>
                {message()}
              </p>
            ) : null}
            <form onSubmit={onSubmit}>
              <div class="mb-2">
                <Input
                  id="name"
                  value={form.data.name}
                  onChange={(e: any) => form.set("name", e.target.value)}
                  type="text"
                  placeholder="Enter your name..."
                  err={form.errors?.name}
                  focus
                />
              </div>
              <div class="mb-2">
                <Input
                  id="email"
                  value={form.data.email}
                  onChange={(e: any) => form.set("email", e.target.value)}
                  type="email"
                  placeholder="Enter your email..."
                  err={form.errors?.email}
                />
              </div>
              <div class="mb-2">
                <InputPasswordToggle
                  id="password"
                  value={form.data.password}
                  onChange={(e: any) => form.set("password", e.target.value)}
                  placeholder="Create password..."
                  err={form.errors?.password}
                />
              </div>
              <div class="mb-2">
                <div class="d-flex">
                  <InputPasswordToggle
                    id="password_confirmation"
                    value={form.data.password_confirmation}
                    onChange={(e: any) => form.set("password_confirmation", e.target.value)}
                    placeholder="Confirm password..."
                    err={form.errors?.password_confirmation}
                    must
                  />
                  <Button
                    type="submit"
                    class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2"
                    label="Signup"
                    icon="bi bi-person-plus"
                    disabled={form.processing}
                  />
                </div>
              </div>
            </form>
            <div class="d-flex justify-content-between">
              <span>Already have an account?</span>
              <a href="/login" class="text-decoration-none">
                Login
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
