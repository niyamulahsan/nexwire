import { useEffect, useRef, useState } from "react";
import { axios, http } from "@/plugins/axios";
import { dialog } from "@/plugins/dialog";
import { pulse } from "@/plugins/pulse";
import Pagebar from "@/components/Pagebar";
import Button from "@/components/Button";
import Input from "@/components/Input";
import Toast, { type ToastHandle } from "@/components/Toast";

type LogItem = { at: string; msg: string };

export default function PluginsTest() {
  const toastRef = useRef<ToastHandle>(null);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [me, setMe] = useState<any>(null);
  const [pulseStatus, setPulseStatus] = useState("idle");

  const log = (msg: string) => setLogs((prev) => [{ at: new Date().toLocaleTimeString(), msg }, ...prev].slice(0, 30));

  useEffect(() => { document.title = "Plugins Test | nexwire"; }, []);

  const checkAxios = async () => {
    try {
      const res = await axios.get("/api/auth/me");
      setMe(res.data?.data ?? res.data);
      log("axios GET /api/auth/me ok");
      toastRef.current?.toastme("Axios request ok (/api/auth/me)", "success");
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "request failed";
      log("axios error: " + msg);
      toastRef.current?.toastme("Axios error: " + msg, "danger");
    }
  };

  const login = async () => {
    try {
      const res = await axios.post("/api/auth/login", { email, password });
      log("login ok: " + (res.data?.message || "success"));
      toastRef.current?.toastme(res.data?.message || "Login ok", "success");
      await checkAxios();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "login failed";
      log("login error: " + msg);
      toastRef.current?.toastme(msg, "danger");
    }
  };

  const testHttp = async () => {
    try {
      // clean client (no baseURL) - just prove it exists and is separate
      const res = await http.get("https://jsonplaceholder.typicode.com/todos/1");
      log("http (clean) GET jsonplaceholder ok: id=" + res.data?.id);
      toastRef.current?.toastme("http (clean client) ok", "info");
    } catch (e: any) {
      log("http error: " + (e?.message || "failed"));
      toastRef.current?.toastme("http error", "danger");
    }
  };

  const testDialog = () => {
    dialog.confirm("Dialog plugin working?", (ok: boolean) => {
      log("confirm result: " + ok);
      if (ok) {
        dialog.prompt("Type something", { placeholder: "hello" }, (r: { ok: boolean; value: string }) => {
          log("prompt result: ok=" + r.ok + " value=" + r.value);
          toastRef.current?.toastme("Prompt value: " + (r.value || "(empty)"), "primary");
        });
      } else {
        dialog.alert("Cancelled");
      }
    });
  };

  const testPulse = () => {
    try {
      setPulseStatus("connecting");
      pulse.connect();
      const ch = pulse.channel("test");
      ch.listen("ping", (payload: unknown) => {
        log("pulse event test.ping: " + JSON.stringify(payload));
        toastRef.current?.toastme("Pulse ping received", "success");
      });
      setPulseStatus("connected (connect() called)");
      log("pulse connect() called; joined channel 'test' listening for 'ping' (needs VITE_SOCKET_ENABLED=true + server socket)");
    } catch (e: any) {
      setPulseStatus("error");
      log("pulse error: " + (e?.message || "failed"));
    }
  };

  return (
    <div className="container-fluid p-0">
      <Pagebar title="Plugins / UI Test" />
      <Toast ref={toastRef} />

      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <div className="card border shadow-sm">
            <div className="card-header fw-semibold">Axios (app client) - Wallet login</div>
            <div className="card-body">
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin email" />
              <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" />
              <div className="d-flex gap-2 flex-wrap">
                <Button className="btn btn-primary btn-sm" label="Login" onClick={login} />
                <Button className="btn btn-outline-secondary btn-sm" label="Check /api/auth/me" onClick={checkAxios} />
                <Button className="btn btn-outline-info btn-sm" label="Test http (clean)" onClick={testHttp} />
              </div>
              <pre className="bg-light border rounded p-2 mt-3 mb-0 small" style={{ maxHeight: 180, overflow: "auto" }}>{JSON.stringify(me, null, 2) || "No user loaded"}</pre>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card border shadow-sm">
            <div className="card-header fw-semibold">Dialog / Toast / Pulse</div>
            <div className="card-body d-flex gap-2 flex-wrap">
              <Button className="btn btn-outline-primary btn-sm" label="Test Dialog (confirm+prompt)" onClick={testDialog} />
              <Button className="btn btn-outline-success btn-sm" label="Toast success" onClick={() => toastRef.current?.toastme("Toast works", "success")} />
              <Button className="btn btn-outline-danger btn-sm" label="Toast danger" onClick={() => toastRef.current?.toastme("Danger toast", "danger")} />
              <Button className="btn btn-outline-warning btn-sm" label="Pulse connect" onClick={testPulse} />
            </div>
            <div className="card-footer small text-muted">
              Pulse status: <b>{pulseStatus}</b> (requires socket server + VITE_SOCKET_ENABLED=true)
              <br />
              Gum plugin: not present in React view (Vue has <code>@/plugins/gum</code>).
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="card border shadow-sm">
            <div className="card-header fw-semibold">Manual form (axios submit pattern)</div>
            <div className="card-body">
              <div className="row g-2 align-items-end">
                <div className="col-md-4">
                  <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="type name" />
                </div>
                <div className="col-md-8 d-flex gap-2">
                  <Button className="btn btn-primary btn-sm" label="Simulate submit" onClick={() => { log("form submit: " + JSON.stringify({ name })); toastRef.current?.toastme("Submitted (local): " + name, "success"); }} />
                  <Button className="btn btn-outline-secondary btn-sm" label="Clear" onClick={() => setName("")} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="card border shadow-sm">
            <div className="card-header fw-semibold">Event log</div>
            <div className="card-body">
              <pre className="bg-light border rounded p-2 mb-0 small" style={{ maxHeight: 260, overflow: "auto" }}>{logs.map((l) => `[${l.at}] ${l.msg}`).join("\n") || "No events yet"}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
