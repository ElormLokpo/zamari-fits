"use client";

import { useRouter } from "next/navigation";


export function LogoutButton() {
  const router = useRouter();


  return (
    <button
      className="hover:underline"
    >
      Log out
    </button>
  );
}
