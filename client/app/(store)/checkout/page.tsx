"use client";

import { CheckoutForm } from "../../components/checkout-form";
import { container } from "../../constants";


export default function CheckoutPage() {
 


  return (
    <div className={`${container} pt-8`}>
      <h1 className="mb-8 text-2xl font-medium">
        Checkout
      </h1>

      <CheckoutForm  />
    </div>
  );
}