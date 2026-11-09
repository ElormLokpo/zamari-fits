import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "../../../components/auth-component";
import { LoginForm } from "../../../components/auth-forms";
import { safeNext } from "../../../lib/utils";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ next?: string }>;
}) {
    const { next } = await searchParams;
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
            <LoginForm next={safeNext(next)} />
        </AuthPage>
    );
}
