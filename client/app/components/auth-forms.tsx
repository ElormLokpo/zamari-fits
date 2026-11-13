"use client";

import Link from "next/link";
import { useState } from "react";
import { btnPrimary, errorText } from "../constants";
import { Field } from "./field";
import { useForm } from "react-hook-form";
import { ForgotInput, forgotSchema, LoginInput, loginSchema, RegisterInput, registerSchema, ResetInput, resetSchema} from "../lib/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForgotPassword, useLoginUser, useRegisterUser, useResetPassword} from "../hooks";




export function LoginForm() {

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  const { mutate: loginUser, isPending, isError } = useLoginUser(() => {
    reset();
  })


  const onSubmit = (data: LoginInput) => {
    loginUser(data);
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <Field<LoginInput>
        name="phone"
        title="Phone number"
        type="tel"
        autoComplete="tel"
        required
        maxLength={10}
        register={register}
        errors={errors}
        placeholder="024 123 4567"
      />
      <Field<LoginInput>
        name="password"
        title="Password"
        type="password"
        autoComplete="current-password"
        required
        register={register}
        errors={errors}
      />

      {isError && (
        <p className={errorText} role="alert">
          {"Invalid phone number or password"}
        </p>
      )}

      <button className={`${btnPrimary} w-full py-4`} disabled={isPending}>
        {isPending ? "Logging in…" : "Log in"}
      </button>
      <p className="text-sm">
        <Link href="/forgot-password" className="underline underline-offset-4">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}


export function RegisterForm() {
  // const [step, setStep] = useState<"details" | "code">("details");


  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  const { mutate: registerUser, isPending, isError } = useRegisterUser(() => {
    reset();
  })


  const onSubmitRegister = async (data: RegisterInput) => {
    registerUser(data);
  }


  // if (step === "code") {
  //   return (
  //     <VerifyCodeForm />
  //   );
  // }




  return (
    <form
      onSubmit={handleSubmit(onSubmitRegister)}
      className="space-y-5"
    >
      <Field<RegisterInput>
        name="name"
        title="Your name"
        autoComplete="name"
        required
        register={register}
        errors={errors}
      />
      <Field<RegisterInput>
        name="phone"
        title="Phone number"
        type="tel"
        autoComplete="tel"
        required
        maxLength={10}
        register={register}
        errors={errors}
        placeholder="024 123 4567"
        hint="We text you a code to confirm it, and updates about your deliveries."
      />
      <Field<RegisterInput>
        name="password"
        title="Password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        register={register}
        errors={errors}
        hint="At least 8 characters."
      />

      {isError && (
        <p className={errorText} role="alert">
          {"Acocunt already exists"}
        </p>
      )}

      <button className={`${btnPrimary} w-full py-4`} disabled={isPending}>
        {isPending ? "Createing Account…" : "Create account"}
      </button>
    </form>
  );
}


// const VerifyCodeForm = () => {


//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm<VerifyInput>({
//     resolver: zodResolver(verifySchema),
//     defaultValues: {
//       phone: "",
//       code: "",
//     },
//   });

//   const { mutate: verifyAccount, isPending } = useVerifyAccount(() => {
//     reset();
//   });

//   const onSubmit = async (data: VerifyInput) => {
//     verifyAccount(data);

//   }

//   return (
//     <form
//       onSubmit={handleSubmit(onSubmit)}
//       className="space-y-5"
//     >
//       <p>
//         We sent a 6-digit code to <strong>your phone number</strong>.
//       </p>
//       <Field<VerifyInput>
//         name="code"
//         title="Code"
//         inputMode="numeric"
//         autoComplete="one-time-code"
//         maxLength={6}
//         required
//         register={register}
//         errors={errors}
//       />

//       <button type="submit" className={`${btnPrimary} w-full py-4`} disabled={isPending}>
//         {isPending ? "Checking…" : "Confirm number"}
//       </button>
//       {/* <button
//         type="button"
//         className="text-sm underline underline-offset-4"
//         onClick={() => register.mutate(form)}
//       >
//         Send a new code
//       </button> */}

//     </form>
//   )
// }


export function ForgotPasswordForm() {
  const [step, setStep] = useState<"phone" | "reset">("phone");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ForgotInput>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      phone: "",

    },
  });

  const { mutate: forgotPassword, isPending } = useForgotPassword(() => {
    reset()
    setStep("reset")
  });


  if (step === "reset") {
    return (
      <ResetPasswordForm />
    );
  }

  const onSubmit = async (data: ForgotInput) => {
    forgotPassword(data)
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <Field
        name="phone"
        title="Phone number"
        type="tel"
        required

        register={register}
        errors={errors}
      />

      <button className={`${btnPrimary} w-full py-4`} disabled={isPending}>
        {isPending ? "Sending code…" : "Send code"}
      </button>
    </form>
  );
}


const ResetPasswordForm = () => {


  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResetInput>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      phone:"",
      code: "",
      password: ""
    },
  });

  const { mutate: resetPassword, isPending } = useResetPassword(
    () => {
      reset()

    }
  );

  const onSubmit = async (data: ResetInput) => {
    resetPassword(data);
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <p>If that number has an account, we have texted it a code.</p>
      <Field
        name="code"
        title="Code"
        inputMode="numeric"
        maxLength={6}
        required


        register={register}
        errors={errors}
      />
      <Field
        name="password"
        title="New password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}

        register={register}
        errors={errors}
      />

      <button type="submit" className={`${btnPrimary} w-full py-4`} disabled={isPending}>
        {isPending ? "Saving…" : "Save new password"}
      </button>
    </form>
  )
}