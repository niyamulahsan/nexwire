# Validation (React)

Backend validation errors are returned by API responses and should be displayed in form components.

## Error format

Typical validation error payload is keyed by field:

```json
{
  "email": ["The email field is required."],
  "password": ["The password must be at least 8 characters."]
}
```

## With gum form

`useGum(defaults)` normalizes validation errors into `form.errors`.

```tsx
import { useGum } from "@/plugins/gum";
import Input from "@/components/Input";
import Button from "@/components/Button";

export function LoginForm() {
  const gum = useGum({ email: "", password: "" });
  const { form } = gum as any; // current React gum typing

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await form.post("/api/auth/login");
  };

  return (
    <form onSubmit={submit}>
      <Input label="Email" value={form.data.email} onChange={(e) => form.set("email", e.target.value)} err={form.errors?.email} />
      <Input label="Password" type="password" value={form.data.password} onChange={(e) => form.set("password", e.target.value)} err={form.errors?.password} />
      <Button type="submit" label="Login" />
    </form>
  );
}
```

## Manual/API errors

When not using gum, catch Axios errors and map `error.response?.data?.errors` (or message) to local state.