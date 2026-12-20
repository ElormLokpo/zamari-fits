"use client";

import axios from "axios";
import Link from "next/link";
import { PageHeader } from "./page-header";
import { btnSmall } from "../../constants";

export function AdminLoadError({ title, error, retry, returnTo }: {
  title: string;
  error: unknown;
  retry: () => void;
  returnTo: string;
}) {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  const message = status === 401
    ? "Please sign in to view this page."
    : status === 403
      ? "An admin account is required to view this page."
      : `Could not load ${title.toLowerCase()}. Please try again.`;

  return <div className="max-w-6xl">
    <PageHeader title={title} />
    <p className="text-alert" role="alert">{message}</p>
    {status === 401
      ? <Link className={`${btnSmall} mt-3 inline-block`} href={`/login?next=${encodeURIComponent(returnTo)}`}>Sign in</Link>
      : <button className={`${btnSmall} mt-3`} onClick={retry}>Try again</button>}
  </div>;
}
