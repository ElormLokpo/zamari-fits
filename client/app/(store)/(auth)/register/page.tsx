import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "../../../components/auth-component";
import { RegisterForm } from "../../../components/auth-forms";

export const metadata: Metadata = { title: "Sign up" };

export default function RegisterPage() {
  return (
    <AuthPage
      title="Create account"
      intro="Your phone number is your login. No email needed."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthPage>
  );
}
