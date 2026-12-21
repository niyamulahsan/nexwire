# Validation

The UI uses backend Zod validation responses. When a form submission fails, API validation errors are surfaced in form components.

## Error format

Validation errors are returned as an object keyed by field name:

```json
{
  "email": ["The email field is required."],
  "password": ["The password must be at least 8 characters."]
}
```

## In components (React + Gum)

The Gum plugin normalises errors from the API into `form.errors`.

```tsx
import { useGum } from "@/plugins/gum";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import Button from "@/components/Button";

export default function LoginForm() {
  const form = useGum({ email: "", password: "" }).form;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    form.post("/api/auth/login", undefined, {
      onSuccess: () => { /* redirect */ },
      onError: () => { /* errors populate automatically */ },
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <Input label="Email" value={form.data.email}
        onChange={(e) => form.set("email", e.target.value)} err={form.errors?.email} />
      <InputPasswordToggle label="Password" value={form.data.password}
        onChange={(e) => form.set("password", e.target.value)} err={form.errors?.password} />
      <Button type="submit" label="Sign In" disabled={form.processing} />
    </form>
  );
}
```

## Error display per component

| Component | Prop | Example |
| --- | --- | --- |
| `Input` | `err` | `err={form.errors?.email}` |
| `InputPasswordToggle` | `err` | `err={form.errors?.password}` |
| `Select` | `err` | `err={form.errors?.user_id}` |
| `TextArea` | `err` | `err={form.errors?.bio}` |
| `Datepicker` | `err` | `err={form.errors?.date}` |

When `err` is a string it displays below the input. If your API returns arrays, pass the first message (or normalize in the form/store layer).

## Vue vs React

| Topic | Vue | React |
| --- | --- | --- |
| Binding | `v-model="form.data.email"` | `value={form.data.email}` + `onChange={(e) => form.set("email", e.target.value)}` |
| Error prop | `:err="form.errors?.email"` | `err={form.errors?.email}` |
| Processing state | `form.processing` (reactive) | `form.processing` (hook state) |