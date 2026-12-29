# Validation

The UI uses the backend's Zod schemas for validation. When a form submission fails, the API returns validation errors that are surfaced automatically in form components.

## Error format

Validation errors are returned as an object keyed by field name:

```json
{
  "email": ["The email field is required."],
  "password": ["The password must be at least 8 characters."]
}
```

## In components

The Gum plugin normalises errors from the API into `form.errors`:

```tsx
import { useGum } from "@/plugins/gum";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import Button from "@/components/Button";

export default function LoginForm() {
  const form = useGum({ email: "", password: "" }).form as any;

  function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    void form.post("/api/auth/login", undefined, {
      onSuccess: () => {
        /* redirect */
      },
      onError: () => {
        /* errors populate automatically */
      }
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <Input
        label="Email"
        value={form.data.email}
        onValueChange={(v: string) => form.set("email", v)}
        err={form.errors?.email}
      />
      <InputPasswordToggle
        label="Password"
        value={form.data.password}
        onValueChange={(v: string) => form.set("password", v)}
        err={form.errors?.password}
      />
      <Button type="submit" label="Sign In" disabled={form.processing} />
    </form>
  );
}
```

## Error display per component

| Component             | Prop  | Example                       |
| --------------------- | ----- | ----------------------------- |
| `Input`               | `err` | `err={form.errors?.email}`    |
| `InputPasswordToggle` | `err` | `err={form.errors?.password}` |
| `Select`              | `err` | `err={form.errors?.user_id}`  |
| `TextArea`            | `err` | `err={form.errors?.bio}`      |
| `Datepicker`          | `err` | `err={form.errors?.date}`     |

When `err` is a string, it displays as red text below the input. When `err` is an array (from nested errors), join or display the first element.
