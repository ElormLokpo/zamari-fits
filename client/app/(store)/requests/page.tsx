import type { Metadata } from "next";
import Link from "next/link";
import { RequestForm } from "../../components/request-form";
import { VoteButton } from "../../components/vote-button";
import { formatDate } from "../../lib/utils";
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

      {/* <section>
        <h2 className="mb-4 text-2xl font-medium">Most wanted</h2>
        {requests.length === 0 ? (
          <p className="text-muted">No requests yet. Be the first.</p>
        ) : (
          <ul className="divide-line border-line divide-y border-y">
            {requests.map((request) => {
              const slug = slugFor(request.productId);
              return (
                <li
                  key={request.id}
                  className="flex flex-wrap items-start justify-between gap-4 py-5"
                >
                  <div className="max-w-md">
                    <p className="font-medium">{request.title}</p>
                    {request.details && (
                      <p className="text-muted mt-1 text-sm">{request.details}</p>
                    )}
                    <p className="text-muted mt-2 text-sm">
                      {request.votes}{" "}
                      {request.votes === 1 ? "person wants" : "people want"} this ·{" "}
                      {formatDate(request.createdAt)}
                    </p>
                  </div>
                  {request.status === "stocked" && slug ? (
                    <Link
                      href={`/product/${slug}`}
                      className="font-medium underline underline-offset-4"
                    >
                      Now in stock
                    </Link>
                  ) : (
                    <VoteButton
                      requestId={request.id}
                      voted={request.voted}
                      loggedIn={!!session}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section> */}
    </div>
  );
}
