import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "@/components/Button";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import { useAuthStore, type RegisterPayload } from "@/stores/auth";
import logo from "@/assets/images/logo.png";

export default function Register() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const processing = useAuthStore((s) => s.processing);
  const [errorMessage, setErrorMessage] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "", password_confirmation: "" });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    try {
      const msg = await register({ ...form, name: form.name.trim(), email: form.email.trim() } as RegisterPayload);
      alert(msg);
      navigate("/login");
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to register right now");
    }
  };

  return (
    <main className="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div className="row"><div className="col-12">
        <div className="card card-body border-0 bg-transparent">
          <div className="text-center mb-2"><img src={logo} alt="logo" style={{ maxHeight: 50 }} /><h5 className="text-uppercase mt-2">Register</h5></div>
          {errorMessage ? <p className="text-center alert alert-danger text-danger py-1 mb-2">{errorMessage}</p> : null}
          <form onSubmit={onSubmit}>
            <div className="mb-2"><Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="mb-2"><Input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="mb-2"><InputPasswordToggle placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
            <div className="mb-2"><InputPasswordToggle placeholder="Confirm password" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} /></div>
            <Button type="submit" className="btn btn-primary w-100" label="Register" disabled={processing} />
          </form>
          <div className="mt-2 text-center"><Link to="/login" className="text-decoration-none">Back to login</Link></div>
        </div>
      </div></div>
    </main>
  );
}
