"use client";


import { useState } from "react";
import { btnPrimary } from "../constants";
import { Field } from "./field";
import { useForm } from "react-hook-form";
import { RequestInput, requestSchema } from "../lib/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateProductRequest } from "../hooks/requests-hook";
import { ImageUpload } from "./admin/image-upload";
import { imageUrl } from "../lib/utils";

export function RequestForm() {

  const [images, setImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)


  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<RequestInput>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      title: "",
      details: "",
      images: []
    }

  })

  const { mutate: createProductRequest, isPending } = useCreateProductRequest(() => {
    reset();
    setImages([])
  });

  const onSubmit = (data: RequestInput) => {
    const finalData = { ...data, images }
    createProductRequest(finalData)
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

      <section>
        <h2 className="mb-3 font-medium">Photos</h2>
        {images.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-3">
            {images.map((url, index) => (
              <li key={url} className="w-28">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl(url, 240)}
                  alt=""
                  className="bg-tile aspect-square w-full object-cover"
                />
                <div className="mt-1 flex justify-between text-xs">
                  <span>{index === 0 ? "Main photo" : ""}</span>
                  <button
                    type="button"
                    className="underline"
                    onClick={() =>
                      setImages(
                        images.filter((u) => u !== url),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <ImageUpload
          count={images.length}
          onBusyChange={setUploading}
          onAdd={(url) => { setImages((prev) => [...prev, url]); }}
        />
      </section>


      <Field<RequestInput>
        name="details"
        title="Anything else we should know? (optional)"
        multiline
        maxLength={500}
        register={register}
        errors={errors}
        hint="Colour, size, a link to a photo."
      />

      <button className={btnPrimary} disabled={isPending || uploading}>
        {isPending ? "Making request" : "Send request"}
      </button>
    </form>
  );
}
