"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "../field";
import { CATEGORIES, CATEGORY_LABELS, GENDERS, GENDER_LABELS, CLOTHING_SIZES, SHOE_SIZES } from "../../types";
import { btnPrimary, btnSecondary, btnSmall, input, label } from "../../constants";
import { imageUrl } from "../../lib/utils";
import { ImageUpload } from "./image-upload";
import { useForm } from "react-hook-form";
import { type ProductInput, ProductOutput, productSchema } from "../../lib/validators"
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateProduct, useDeleteProduct, useUpdateProduct } from "@/app/hooks/products-hook";

export type ProductFormData = {
  id?: string;
  name: string;
  brand: string;
  description: string;
  category: string;
  gender: string;
  price: number;
  images: string[];
  isActive: boolean;
  variants: { size: string; stock: number }[];
};

const EMPTY: ProductInput & {
  images: string[],
  // eslint-disable-next-line
  variants: any[],
  isActive: boolean
} = {
  name: "",
  brand: "",
  description: "",
  category: "footwear",
  gender: "men",
  price: "0",
  images: [],
  isActive: true,
  variants: [],
};

export function ProductForm({ initial = EMPTY, isEdit = false }: {
  initial?: ProductInput & {
    id?: string, images: string[],
    slug?: string,
    isActive: boolean,
    // eslint-disable-next-line
    variants: any[],
  },
  isEdit: boolean
}) {
  const router = useRouter();

  const [images, setImages] = useState([...initial.images as string[]])
  const [uploading, setUploading] = useState(false)
  const [isActive, setIsActive] = useState(initial.isActive)
  const [rows, setRows] = useState(
    initial.variants.map((v) => ({ size: v.size, stock: String(v.stock) })),
  );


  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    // eslint-disable-next-line
  } = useForm<ProductInput, any, ProductOutput>({
    resolver: zodResolver(productSchema),
    defaultValues: { ...initial },
  });

  const { mutate: createProduct, isPending: isAddingProduct } = useCreateProduct(() => {
    reset();
  })

  const { mutate: updateProduct, isPending: isUpdatingProduct } = useUpdateProduct(initial.slug as string, () => {
    reset();
  })

  const { mutate: deleteProduct } = useDeleteProduct();

  function applyPreset(sizes: string[]) {
    setRows(
      sizes.map((size) => rows.find((r) => r.size === size) ?? { size, stock: "0" }),
    );
  }

  function submit(data: ProductInput) {

    const pesewas = Math.round(Number(data.price) * 100);

    const variants = rows
      .filter((r) => r.size.trim())
      .map((r) => ({
        size: r.size.trim(),
        stock: Math.max(0, Math.floor(Number(r.stock) || 0)),
      }));


    const finalData = { ...data, price: pesewas, images, variants, isActive }

 
    if (isEdit) { updateProduct(finalData) }

    else { createProduct(finalData) }
  }


  return (
    <form onSubmit={handleSubmit(submit)} className="max-w-3xl space-y-8">
      <section className="grid gap-5 sm:grid-cols-2">
        <Field<ProductInput>
          name="name"
          title="Name"
          required
          register={register}
          errors={errors}

        />
        <Field<ProductInput>
          name="brand"
          title="Brand"
          required
          register={register}
          errors={errors}
        />

        <div>
          <label htmlFor="category" className={label}>
            Category
          </label>
          <select
            id="category"
            className={input}
            {...register("category")}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
          {errors?.["category"]?.message}
        </div>


        <div>
          <label htmlFor="gender" className={label}>
            For
          </label>
          <select
            id="gender"
            className={input}
            {...register("gender")}
          >
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {GENDER_LABELS[g]}
              </option>
            ))}
          </select>

          {errors?.["gender"]?.message}
        </div>

        <Field<ProductInput>
          name="price"
          title="Price (GH₵)"
          type="number"
          min="1"
          step="0.01"
          required
          register={register}
          errors={errors}
        />
        <div className="flex items-end pb-3">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>Visible in the shop</span>
          </label>
        </div>

        <div className="sm:col-span-2">
          <Field<ProductInput>
            name="description"
            title="Description"
            multiline
            register={register}
            errors={errors}
          />
        </div>
      </section>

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

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-medium">Sizes and stock</h2>
          <div className="flex gap-2">
            <button
              type="button"
              className={btnSmall}
              onClick={() => applyPreset(SHOE_SIZES)}
            >
              Shoe sizes
            </button>
            <button
              type="button"
              className={btnSmall}
              onClick={() => applyPreset(CLOTHING_SIZES)}
            >
              Clothing sizes
            </button>
            <button
              type="button"
              className={btnSmall}
              onClick={() => applyPreset(["One size"])}
            >
              One size
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {rows.map((row, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                aria-label="Size"
                placeholder="Size"
                value={row.size}
                onChange={(e) =>
                  setRows(
                    rows.map((r, i) =>
                      i === index ? { ...r, size: e.target.value } : r,
                    ),
                  )
                }
                className={`${input} w-32 py-2`}
              />
              <input
                aria-label={`Stock for size ${row.size}`}
                type="number"
                min="0"
                placeholder="Stock"
                value={row.stock}
                onChange={(e) =>
                  setRows(
                    rows.map((r, i) =>
                      i === index ? { ...r, stock: e.target.value } : r,
                    ),
                  )
                }
                className={`${input} w-28 py-2`}
              />
              <button
                type="button"
                className="text-sm underline"
                onClick={() => setRows(rows.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className={`${btnSmall} mt-3`}
          onClick={() => setRows([...rows, { size: "", stock: "0" }])}
        >
          Add a size
        </button>
      </section>


      <div className="flex flex-wrap items-center gap-3">
        <button className={btnPrimary} type="submit" disabled={uploading || isAddingProduct || isUpdatingProduct}>
          {isEdit ? (isUpdatingProduct ? "Saving..." : "Edit Product") : (isAddingProduct ? "Adding Product..." : "Add Product")}
        </button>
        <button
          type="button"
          className={btnSecondary}
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </button>
        {initial.id && (
          <button
            type="button"
            className="text-alert ml-auto text-sm underline"
            disabled={false}
            onClick={() => {
              deleteProduct(initial.id as string)
            }}
          >
            Delete product
          </button>
        )}
      </div>
    </form>
  );
}
