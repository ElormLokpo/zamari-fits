"use client";

import Link from "next/link";
import { useState } from "react";
import {
  useForgotPassword,
  useLogin,
  useRegister,
  useResetPassword,
  useVerify,
} from "../hooks/use-auth";
import { btnPrimary, errorText } from "../constants";
import { Field } from "./field";


function goTo(path: string) {
  window.location.assign(path);
}

export function LoginForm({ next }: { next: string }) {
  const login = useLogin();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        login.mutate(
          { phone, password },
          {
            onSuccess: (data) =>
              goTo(data.user.role === "admin" && next === "/" ? "/admin" : next),
          },
        );
      }}
      className="space-y-5"
    >
      <Field
        name="phone"
        title="Phone number"
        type="tel"
        autoComplete="tel"
        required
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="024 123 4567"
      />
      <Field
        name="password"
        title="Password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {login.error && (
        <p className={errorText} role="alert">
          {login.error.message}
        </p>
      )}
      <button className={`${btnPrimary} w-full py-4`} disabled={login.isPending}>
        {login.isPending ? "Logging in…" : "Log in"}
      </button>
      <p className="text-sm">
        <Link href="/forgot-password" className="underline underline-offset-4">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}


export function RegisterForm() {
  const register = useRegister();
  const verify = useVerify();
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [step, setStep] = useState<"details" | "code">("details");
  const [code, setCode] = useState("");

  if (step === "code") {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          verify.mutate({ phone: form.phone, code }, { onSuccess: () => goTo("/") });
        }}
        className="space-y-5"
      >
        <p>
          We sent a 6-digit code to <strong>{form.phone}</strong>.
        </p>
        <Field
          name="code"
          title="Code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {verify.error && (
          <p className={errorText} role="alert">
            {verify.error.message}
          </p>
        )}
        <button className={`${btnPrimary} w-full py-4`} disabled={verify.isPending}>
          {verify.isPending ? "Checking…" : "Confirm number"}
        </button>
        <button
          type="button"
          className="text-sm underline underline-offset-4"
          onClick={() => register.mutate(form)}
        >
          Send a new code
        </button>
        {register.error && <p className={errorText}>{register.error.message}</p>}
      </form>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        register.mutate(form, { onSuccess: () => setStep("code") });
      }}
      className="space-y-5"
    >
      <Field
        name="name"
        title="Your name"
        autoComplete="name"
        required
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <Field
        name="phone"
        title="Phone number"
        type="tel"
        autoComplete="tel"
        required
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        placeholder="024 123 4567"
        hint="We text you a code to confirm it, and updates about your deliveries."
      />
      <Field
        name="password"
        title="Password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        hint="At least 8 characters."
      />
      {register.error && (
        <p className={errorText} role="alert">
          {register.error.message}
        </p>
      )}
      <button className={`${btnPrimary} w-full py-4`} disabled={register.isPending}>
        {register.isPending ? "Sending code…" : "Create account"}
      </button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const forgot = useForgotPassword();
  const reset = useResetPassword();
  const [step, setStep] = useState<"phone" | "reset">("phone");
  const [form, setForm] = useState({ phone: "", code: "", password: "" });

  if (step === "reset") {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          reset.mutate(form, { onSuccess: () => goTo("/login") });
        }}
        className="space-y-5"
      >
        <p>If that number has an account, we have texted it a code.</p>
        <Field
          name="code"
          title="Code"
          inputMode="numeric"
          maxLength={6}
          required
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
        />
        <Field
          name="password"
          title="New password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        {reset.error && (
          <p className={errorText} role="alert">
            {reset.error.message}
          </p>
        )}
        <button className={`${btnPrimary} w-full py-4`} disabled={reset.isPending}>
          {reset.isPending ? "Saving…" : "Save new password"}
        </button>
      </form>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        forgot.mutate({ phone: form.phone }, { onSuccess: () => setStep("reset") });
      }}
      className="space-y-5"
    >
      <Field
        name="phone"
        title="Phone number"
        type="tel"
        required
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        placeholder="024 123 4567"
      />
      {forgot.error && (
        <p className={errorText} role="alert">
          {forgot.error.message}
        </p>
      )}
      <button className={`${btnPrimary} w-full py-4`} disabled={forgot.isPending}>
        {forgot.isPending ? "Sending code…" : "Send code"}
      </button>
    </form>
  );
}
