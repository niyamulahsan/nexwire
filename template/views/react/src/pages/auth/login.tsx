import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import { useAuthStore, type LoginPayload } from "@/stores/auth";
import logo from "@/assets/images/logo.png";

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const processing = useAuthStore((s) => s.processing);
  const [errorMessage, setErrorMessage] = useState("");
  const [form, setForm] = useState({ email: "", password: "", remember: false });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    try {
      await login({ email: form.email.trim(), password: form.password, remember: !!form.remember } as LoginPayload);
      setForm((f) => ({ ...f, password: "" }));
      navigate("/");
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to login right now");
      setForm((f) => ({ ...f, password: "" }));
    }
  };

  return (
    <main className="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div className="row">
        <div className="col-12">
          <div className="card card-body border-0 bg-transparent">
            <div className="text-center mb-2">
              <img src={logo} alt="logo" style={{ maxHeight: 50 }} />
              <h5 className="text-uppercase mt-2">Login</h5>
            </div>
            {errorMessage ? <p className="text-center alert alert-danger text-danger py-1 mb-2">{errorMessage}</p> : null}
            <form onSubmit={onSubmit}>
              <div className="mb-2">
                <Input id="email" type="email" placeholder="Enter your email..." focus value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="d-flex mb-2">
                <InputPasswordToggle id="password" placeholder="Enter your password..." value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                <Button type="submit" className="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2 align-items-start" label="Login" icon="bi bi-box-arrow-in-right" disabled={processing} />
              </div>
              <div className="mb-2">
                <Checkbox id="remember-me" label="Remember me" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
              </div>
            </form>
            <div className="d-flex justify-content-between">
              <Link to="/forget-password" className="text-decoration-none">Forget Password?</Link>
              <Link to="/register" className="text-decoration-none">Register</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
