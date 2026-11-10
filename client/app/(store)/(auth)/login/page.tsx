import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "../../../components/auth-component";
import { LoginForm } from "../../../components/auth-forms";


export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  
    return (
        <AuthPage
            title="Log in"
            footer={
                <>
                    New here?{" "}
                    <Link href="/register" className="font-medium underline underline-offset-4">
                        Create an account
                    </Link>
                </>
            }
        >
            <LoginForm  />
        </AuthPage>
    );
}
