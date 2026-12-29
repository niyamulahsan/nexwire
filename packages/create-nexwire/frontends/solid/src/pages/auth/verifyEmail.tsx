import { useSearchParams } from "@solidjs/router";
import { createSignal } from "solid-js";
import logo from "@/assets/images/logo.png";
import { useGum } from "@/plugins/gum";
import { useAuthStore } from "@/stores/auth";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const auth = useAuthStore();
  const gum = useGum();

  const email = String(params.email || "").trim();
  const token = String(params.token || "").trim();
  const [message, setMessage] = createSignal("Verifying your email...");
  const [isError, setIsError] = createSignal(false);

  void (async () => {
    if (!email || !token) {
      setIsError(true);
      setMessage("Invalid verification link. Request a new one.");
      return;
    }
    await (gum as any).postWith({
      fetcher: () => auth.verifyEmail({ email, token }),
      onSuccess: (res: any) => {
        setIsError(false);
        setMessage(typeof res === "string" ? res : String(res?.data || "Email verified successfully. You can now login."));
      },
      onError: (_errors: any, error: any) => {
        setIsError(true);
        setMessage(error instanceof Error ? error.message : "Failed to verify email");
      }
    });
  })();

  return (
    <main class="container-fluid d-flex justify-content-center align-items-center vh-100">
      <div class="row">
        <div class="col-12">
          <div class="card card-body border-0 bg-transparent">
            <div class="text-center mb-2">
              <img src={logo} alt="nexwire" style={{ "max-height": "50px" }} />
              <h5 class="text-center text-uppercase mt-2">Email Verification</h5>
            </div>
            {message() ? (
              <p class={`text-center alert py-1 mb-2 ${isError() ? "alert-danger text-danger" : "alert-success text-success"}`}>
                {message()}
              </p>
            ) : null}
            <div class="text-center">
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
