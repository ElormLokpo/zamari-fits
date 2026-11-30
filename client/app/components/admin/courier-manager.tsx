"use client";


import { Field } from "../field";

import { btnPrimary, btnSmall } from "../../constants";
import { useForm } from "react-hook-form";
import { CourierInput, CourierOutput, courierSchema } from "@/app/lib/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateCourier, useDeleteCourier } from "@/app/hooks/couriers-hook";

type Courier = { id: string; name: string; phone: string; isActive: boolean };

export function CourierManager({ couriers }: { couriers: Courier[] }) {


  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    // eslint-disable-next-line
  } = useForm<CourierInput, any, CourierOutput>({
    resolver: zodResolver(courierSchema),
    defaultValues: {
      phone: "",
      name: "",
      isActive: true
    },
  });

  const { mutate: createCourier, isPending } = useCreateCourier(() => {
    reset()
  });


  const onSubmit = (data: CourierOutput) => {
    createCourier(data);
  }



  return (
    <div className="grid max-w-4xl gap-12 md:grid-cols-[1fr_320px]">
      <ul className="divide-line border-line divide-y border-y">
        {couriers.map((courier) => (
          <CourierRow
            key={courier.id}
            courier={courier}
          />
        ))}
        {couriers.length === 0 && (
          <li className="text-muted py-6">No couriers yet. Add your first one.</li>
        )}
      </ul>

      <form
        className="space-y-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <h2 className="font-medium">Add a courier</h2>
        <Field<CourierInput>
          name="name"
          title="Name"
          required
          register={register}
          errors={errors}
        />
        <Field<CourierInput>
          name="phone"
          title="Phone number"
          type="tel"
          maxLength={10}
          placeholder="Eg. 020555222111"
          required
          register={register}
          errors={errors}
          hint="Customers see this number in their delivery SMS."
        />

        <button className={btnPrimary} disabled={isPending}>
          {isPending ? "Adding courier" : "Add courier"}
        </button>
      </form>
    </div>
  );
}

function CourierRow({ courier }: { courier: Courier }) {
  const { mutate: deleteCourier, isPending: isDeleting } = useDeleteCourier();

  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div className={courier.isActive ? "" : "text-muted"}>
        <p className="font-medium">{courier.name}</p>
        <p className="text-sm">{courier.phone}</p>
      </div>
      <button
        className={btnSmall}
        disabled={isDeleting}
        onClick={() => deleteCourier(courier.id)}
      >
        {isDeleting ? "Deleting courier..." : "Delete courier"}
      </button>
    </li>
  );
}
