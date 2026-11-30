import type { Metadata } from "next";
import Link from "next/link";
import { RequestForm } from "../../components/request-form";

import { container } from "../../constants";

export const metadata: Metadata = { title: "Request a product" };

export default async function RequestsPage() {

  const session = true

  return (
    <div className={`${container} grid gap-14 pt-8 lg:grid-cols-[420px_1fr]`}>
      <section>
        <h1 className="font-display text-6xl leading-[0.9] font-extrabold tracking-tight uppercase">
          Request a product
        </h1>
        <p className="text-muted mt-4 mb-8">
          Cannot find a shoe or piece of kit? Tell us. When more people ask for the same
          thing, it goes to the top of our list.
        </p>
        {session ? (
          <RequestForm />
        ) : (
          <p>
            <Link
              href="/login?next=/requests"
              className="font-medium underline underline-offset-4"
            >
              Log in
            </Link>{" "}
            or{" "}
            <Link href="/register" className="font-medium underline underline-offset-4">
              create an account
            </Link>{" "}
            to send a request.
          </p>
        )}
      </section>

    </div>
  );
}
