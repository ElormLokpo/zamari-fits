"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { btnPrimary } from "../constants";
import { Field } from "./field";
import { useForm } from "react-hook-form";
import { RequestInput, requestSchema } from "../lib/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateProductRequest } from "../hooks/requests-hook";

export function RequestForm() {




  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<RequestInput>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      title: "",
      details: ""
    }

  })

  const { mutate: createProductRequest, isPending } = useCreateProductRequest(() => {
    reset();
  });

  const onSubmit = (data: RequestInput) => {
    createProductRequest(data)
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <Field<RequestInput>
        name="title"
        title="What are you looking for?"
        required
        minLength={3}
        maxLength={120}
        register={register}
        errors={errors}
        placeholder="Air Max 95, black, size 43"
      />
      <Field<RequestInput>
        name="details"
        title="Anything else we should know? (optional)"
        multiline
        maxLength={500}
        register={register}
        errors={errors}
        hint="Colour, size, a link to a photo."
      />

      <button className={btnPrimary} disabled={isPending}>
        {isPending ? "Making request" : "Send request"}
      </button>
    </form>
  );
}
