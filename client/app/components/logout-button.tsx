"use client";

import { useLogout } from "../hooks";


export function LogoutButton() {
  const { mutate: logoutUser, isPending } = useLogout()


  return (
    <button
      onClick={() => logoutUser()}
      className="hover:underline"
    >
      {isPending ? "Logging out" : "Log out"}
    </button>
  );
}
