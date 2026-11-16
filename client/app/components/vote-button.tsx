"use client";

import { useRouter } from "next/navigation";

import { btnSmall } from "../constants";

export function VoteButton({
  requestId,
  voted,
  loggedIn,
}: {
  requestId: string;
  voted: boolean;
  loggedIn: boolean;
}) {
  const router = useRouter();


  return (
    <button
      aria-pressed={voted}
      disabled={false}
      onClick={() => {

      }}
      className={`${btnSmall} ${voted ? "border-ink bg-ink text-white hover:bg-neutral-700" : ""}`}
    >
      {voted ? "Added" : "I want this too"}
    </button>
  );
}
