import { useState } from "react";
import axios from "axios";
import {
  IconAlertCircle,
  IconMailCheck,
} from "@tabler/icons-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";

import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import AuthLayout from "../components/AuthLayout";
import { authService } from "../services/authService";
import {
  verifyEmailSchema,
  type VerifyEmailFormValues,
} from "../schemas/authSchema";

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      "Email verification failed. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
};

interface VerifyEmailLocationState {
  email?: string;
}

const VerifyEmailPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const locationState = location.state as VerifyEmailLocationState | null;
  const initialEmail = locationState?.email ?? "";

  const [resendError, setResendError] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: initialEmail,
      code: "",
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (values: VerifyEmailFormValues) =>
      authService.verifyEmail(values),

    onSuccess: () => {
      navigate("/login", {
        replace: true,
        state: { email: getValues("email") },
      });
    },
  });

  const resendMutation = useMutation({
    mutationFn: (email: string) =>
      authService.resendVerification({ email }),

    onSuccess: (response) => {
      setResendError(null);
      setResendSuccess(
        response.message || "A new verification code has been sent.",
      );
    },

    onError: (error: unknown) => {
      setResendSuccess(null);
      setResendError(getErrorMessage(error));
    },
  });

  const onSubmit = (values: VerifyEmailFormValues) => {
    setResendError(null);
    setResendSuccess(null);
    verifyMutation.mutate(values);
  };

  const handleResend = () => {
    const email = getValues("email").trim();

    setResendError(null);
    setResendSuccess(null);

    resendMutation.mutate(email);
  };

  return (
    <AuthLayout
      title="Verify your email"
      description="Enter the six-digit verification code sent to your email address."
      footer={
        <>
          Already verified?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand transition-colors hover:text-brand-hover"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        {verifyMutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm leading-5 text-danger"
          >
            <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{getErrorMessage(verifyMutation.error)}</span>
          </div>
        )}

        {resendError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm leading-5 text-danger"
          >
            <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{resendError}</span>
          </div>
        )}

        {resendSuccess && (
          <div
            role="status"
            className="rounded-xl border border-success/30 bg-success/10 p-3 text-sm leading-5 text-success"
          >
            {resendSuccess}
          </div>
        )}

        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          required
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Verification code"
          placeholder="Enter 6-digit code"
          inputMode="numeric"
          maxLength={6}
          autoComplete="one-time-code"
          required
          leftIcon={<IconMailCheck size={17} />}
          error={errors.code?.message}
          {...register("code")}
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={verifyMutation.isPending}
        >
          Verify email
        </Button>

        <div className="flex flex-col items-center gap-2 pt-1">
          <p className="text-sm text-secondary-text">
            Didn't receive the code?
          </p>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            loading={resendMutation.isPending}
            disabled={verifyMutation.isPending}
            onClick={handleResend}
          >
            Resend verification code
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default VerifyEmailPage;
