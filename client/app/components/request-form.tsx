"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { btnPrimary, errorText } from "../constants";
import { Field } from "./field";

export function RequestForm() {
  const router = useRouter();

  const [form, setForm] = useState({ title: "", details: "" });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

      }}
      className="space-y-5"
    >
      <Field
        name="title"
        title="What are you looking for?"
        required
        minLength={3}
        maxLength={120}
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        placeholder="Air Max 95, black, size 43"
      />
      <Field
        name="details"
        title="Anything else we should know? (optional)"
        multiline
        maxLength={500}
        value={form.details}
        onChange={(e) => setForm({ ...form, details: e.target.value })}
        hint="Colour, size, a link to a photo."
      />

      <button className={btnPrimary} disabled={false}>
        Send request
      </button>
    </form>
  );
}
