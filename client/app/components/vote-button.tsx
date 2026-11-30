"use client";
import { btnSmall } from "../constants";

export function VoteButton({
  voted, 
}: {
  requestId: string;
  voted: boolean;
  loggedIn: boolean;
}) {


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
