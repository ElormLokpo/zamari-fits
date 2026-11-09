import type { Metadata } from "next";
import { AuthPage } from "../../../components/auth-component";
import { ForgotPasswordForm } from "../../../components/auth-forms";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthPage title="Reset password" intro="We will text a code to your phone.">
      <ForgotPasswordForm />
    </AuthPage>
  );
}
