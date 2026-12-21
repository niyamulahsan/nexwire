import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import { useGum } from "@/plugins/gum";
import { type RegisterPayload, useAuthStore } from "@/stores/auth";

export default function Register() {
  const navigate = useNavigate();
  const auth = useAuthStore();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const gum = useGum({ name: "", email: "", password: "", password_confirmation: "" });
  const form = (gum as any).form;

  const onSubmit = async (e: React.FormEvent) => {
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
        if (useAuthStore.getState().isAuthenticated) {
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
    <main className="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div className="row">
        <div className="col-12">
          <div className="card card-body border-0 bg-transparent">
            <div className="text-center mb-2">
              <img src={logo} alt="bscode" style={{ maxHeight: 50 }} />
              <h5 className="text-uppercase mt-2">Register</h5>
            </div>
            {message ? (
              <p className={`text-center alert py-1 mb-2 ${isError ? "alert-danger text-danger" : "alert-success text-success"}`}>
                {message}
              </p>
            ) : null}
            <form onSubmit={onSubmit}>
              <div className="mb-2">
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
              <div className="mb-2">
                <Input
                  id="email"
                  value={form.data.email}
                  onChange={(e: any) => form.set("email", e.target.value)}
                  type="email"
                  placeholder="Enter your email..."
                  err={form.errors?.email}
                />
              </div>
              <div className="mb-2">
                <InputPasswordToggle
                  id="password"
                  value={form.data.password}
                  onChange={(e: any) => form.set("password", e.target.value)}
                  placeholder="Create password..."
                  err={form.errors?.password}
                />
              </div>
              <div className="mb-2">
                <div className="d-flex">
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
                    className="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2"
                    label="Signup"
                    icon="bi bi-person-plus"
                    disabled={form.processing}
                  />
                </div>
              </div>
            </form>
            <div className="d-flex justify-content-between">
              <span>Already have an account?</span>
              <Link to="/login" className="text-decoration-none">
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
