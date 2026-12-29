import { useNavigate, useSearchParams } from "@solidjs/router";
import { createSignal } from "solid-js";
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import { useGum } from "@/plugins/gum";
import { type ResetPayload, useAuthStore } from "@/stores/auth";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const auth = useAuthStore();

  const email = String(params.email || "");
  const token = String(params.token || "");
  const isLinkValid = !!(token && email);

  const gum = useGum({ email, token, password: "", password_confirmation: "" });
  const form = (gum as any).form;
  const [message, setMessage] = createSignal(isLinkValid ? "Set your new password" : "Invalid reset link. Request a new one.");
  const [isError, setIsError] = createSignal(!isLinkValid);

  const onSubmit = async (e: Event) => {
    e.preventDefault();
    if (!isLinkValid) return;
    setMessage("");
    setIsError(false);
    if (form.data.password !== form.data.password_confirmation) {
      setIsError(true);
      setMessage("Password confirmation does not match");
      return;
    }
    await form.postWith({
      fetcher: (body: any) => auth.resetPassword(body as ResetPayload),
      transform: (data: any) => ({
        email: String(data.email || "").trim(),
        token: String(data.token || "").trim(),
        password: data.password,
        password_confirmation: data.password_confirmation
      }),
      onSuccess: async (res: any) => {
        setIsError(false);
        setMessage(typeof res === "string" ? res : String(res?.data || "Password reset successfully"));
        navigate("/login");
      },
      onError: (_errors: any, error: any) => {
        setIsError(true);
        setMessage(error instanceof Error ? error.message : "Failed to reset password");
      }
    });
  };

  return (
    <main class="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div class="row">
        <div class="col-12">
          <div class="card card-body border-0 bg-transparent">
            <div class="text-center mb-2">
              <img src={logo} alt="nexwire" style={{ "max-height": "50px" }} />
              <h5 class="text-uppercase mt-2">Reset Password</h5>
            </div>
            {message() ? (
              <p class={`text-center alert py-1 mb-2 ${isError() ? "alert-danger text-danger" : "alert-success text-success"}`}>
                {message()}
              </p>
            ) : null}
            <form id="formAuthentication" class={!isLinkValid ? "pe-none opacity-50" : ""} onSubmit={onSubmit}>
              <div class="mb-2">
                <InputPasswordToggle
                  id="password"
                  value={form.data.password}
                  onChange={(e: any) => form.set("password", e.target.value)}
                  placeholder="New password..."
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
                  />
                  <Button
                    type="submit"
                    label="Reset"
                    class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2"
                    icon="bi bi-key"
                    disabled={form.processing}
                  />
                </div>
              </div>
            </form>
            <div class="text-start">
              <a href="/login" class="nav nav-link p-0">
                <i class="bi bi-chevron-left"></i>
                <span class="text-decoration-none">Back to login</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
