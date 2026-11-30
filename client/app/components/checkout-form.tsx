"use client";

import { formatPrice } from "../lib/utils";
import { btnPrimary} from "../constants";
import { Field } from "./field";
import { useCartStore } from "../store";
import { CheckoutInput, CheckoutOutput, checkoutSchema } from "../lib/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { usePlaceOrder } from "../hooks/orders-hook";

export function CheckoutForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CheckoutOutput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      phone: "",
      address: "",
      city: "",
      note: ""
    },
  });
  const { clearCart, getSubtotal } = useCartStore((state) => state)

  const { mutate: placeOrder, isPending: isPlacingOrder } = usePlaceOrder(() => {
    reset();
    clearCart();
  })

 ;
  const items = useCartStore((state) => state.items);

  const subtotal = getSubtotal();


  async function submit(data: CheckoutOutput) {
    const finalData = {
      contactPhone: data.phone,
      address: data.address,
      city: data.city,
      note: data.note,

      items: items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      })),
    }


    placeOrder(finalData)
  }



  if (items.length === 0) {
    return <p className="text-muted">Your bag is empty, so there is nothing to order.</p>;
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
      <form onSubmit={handleSubmit(submit)} className="max-w-xl space-y-5">
        <h2 className="text-xl font-medium">Delivery details</h2>
        <Field<CheckoutInput>
          name="phone"
          title="Phone number"
          type="tel"
          required
          maxLength={10}
          placeholder="eg. 020301040"
          register={register}
          errors={errors}
          hint="The courier and our delivery code SMS go to this number."
        />
        <Field<CheckoutInput>
          name="address"
          title="Address"
          register={register}
          errors={errors}
          hint="House number, street and a landmark the courier can find."
        />
        <Field<CheckoutInput>
          name="city"
          title="City or town"
          required
          register={register}
          errors={errors}
        />
        <Field<CheckoutInput>
          name="note"
          title="Note for the courier (optional)"
          multiline
          register={register}
          errors={errors}
        />



        <button className={`${btnPrimary} w-full py-4`} disabled={isPlacingOrder}>
          {isPlacingOrder ? "Placing order…" : "Place order"}
        </button>
        <p className="text-muted text-sm">
          You pay {formatPrice(subtotal)} to the courier when your order arrives.
        </p>
      </form>

      <aside>
        <h2 className="mb-4 text-xl font-medium">Your order</h2>
        <ul className="border-line space-y-3 border-b pb-4">
          {items.map((item) => (
            <li key={item.variantId} className="flex justify-between gap-4 text-sm">
              <span>
                {item.quantity} × {item.product.name}
                <span className="text-muted"> (size {item.size})</span>
              </span>
              <span>{formatPrice(item.product.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between pt-4 font-medium">
          <span>Total on delivery</span>
          <span>{formatPrice(subtotal)}</span>
        </p>
      </aside>
    </div>
  );
}
