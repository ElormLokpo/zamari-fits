"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "../field";

import { btnPrimary, btnSmall, errorText } from "../../constants";

type Courier = { id: string; name: string; phone: string; isActive: boolean };

export function CourierManager({ couriers }: { couriers: Courier[] }) {
  const router = useRouter();

  const [form, setForm] = useState({ name: "", phone: "" });

  return (
    <div className="grid max-w-4xl gap-12 md:grid-cols-[1fr_320px]">
      <ul className="divide-line border-line divide-y border-y">
        {couriers.map((courier) => (
          <CourierRow
            key={courier.id}
            courier={courier}
            onSaved={() => router.refresh()}
          />
        ))}
        {couriers.length === 0 && (
          <li className="text-muted py-6">No couriers yet. Add your first one.</li>
        )}
      </ul>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();

        }}
      >
        <h2 className="font-medium">Add a courier</h2>
        <Field
          name="name"
          title="Name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Field
          name="phone"
          title="Phone number"
          type="tel"
          required
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          hint="Customers see this number in their delivery SMS."
        />

        <button className={btnPrimary} disabled={false}>
          Add courier
        </button>
      </form>
    </div>
  );
}

function CourierRow({ courier, onSaved }: { courier: Courier; onSaved: () => void }) {

  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div className={courier.isActive ? "" : "text-muted"}>
        <p className="font-medium">{courier.name}</p>
        <p className="text-sm">{courier.phone}</p>
      </div>
      <button
        className={btnSmall}
        disabled={false}
        onClick={() => { }

        }
      >
        {courier.isActive ? "Deactivate" : "Activate"}
      </button>
    </li>
  );
}
