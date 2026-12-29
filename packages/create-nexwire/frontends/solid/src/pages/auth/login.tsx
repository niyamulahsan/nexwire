import { useNavigate } from "@solidjs/router";
import { createSignal } from "solid-js";
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import { useGum } from "@/plugins/gum";
import { type LoginPayload, useAuthStore } from "@/stores/auth";

export default function Login() {
  const navigate = useNavigate();
  const auth = useAuthStore();
  const [errorMessage, setErrorMessage] = createSignal("");

  const gum = useGum({ email: "", password: "", remember: false });
  const form = (gum as any).form;

  const onSubmit = async (e: Event) => {
    e.preventDefault();
    setErrorMessage("");
    await form.postWith({
      fetcher: (body: any) => auth.login(body as LoginPayload),
      transform: (data: any) => ({ email: String(data.email || "").trim(), password: data.password, remember: !!data.remember }),
      onSuccess: async () => {
        form.reset("password");
        navigate("/");
      },
      onError: (_errors: any, error: any) => {
        setErrorMessage(error instanceof Error ? error.message : "Unable to login right now");
        form.reset("password");
      }
    });
  };

  return (
    <main class="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div class="row">
        <div class="col-12">
          <div class="card card-body border-0 bg-transparent">
            <div class="text-center mb-2">
              <img src={logo} alt="logo" style={{ "max-height": "50px" }} />
              <h5 class="text-uppercase mt-2">Login</h5>
            </div>
            {errorMessage() ? <p class="text-center alert alert-danger text-danger py-1 mb-2">{errorMessage()}</p> : null}
            <form onSubmit={onSubmit}>
              <div class="mb-2">
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email..."
                  focus
                  value={form.data.email}
                  onChange={(e: any) => form.set("email", e.target.value)}
                />
              </div>
              <div class="d-flex mb-2">
                <InputPasswordToggle
                  id="password"
                  placeholder="Enter your password..."
                  value={form.data.password}
                  onChange={(e: any) => form.set("password", e.target.value)}
                />
                <Button
                  type="submit"
                  class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2 align-items-start"
                  label="Login"
                  icon="bi bi-box-arrow-in-right"
                  disabled={form.processing}
                />
              </div>
              <div class="mb-2">
                <Checkbox
                  id="remember-me"
                  label="Remember me"
                  checked={!!form.data.remember}
                  onChange={(e: any) => form.set("remember", e.target.checked)}
                />
              </div>
            </form>
            <div class="d-flex justify-content-between">
              <a href="/forget-password" class="text-decoration-none">
                Forget Password?
              </a>
              <a href="/register" class="text-decoration-none">
                Register
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
