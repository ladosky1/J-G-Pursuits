import { useState } from "react";
import axios from "axios";
import {
  IconAlertCircle,
  IconEye,
  IconEyeOff,
  IconLock,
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
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas/authSchema";

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      "Unable to reset your password. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
};

interface ResetPasswordLocationState {
  email?: string;
}

const ResetPasswordPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const locationState = location.state as ResetPasswordLocationState | null;
  const initialEmail = locationState?.email ?? "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: initialEmail,
      code: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (values: ResetPasswordFormValues) =>
      authService.resetPassword({
        email: values.email,
        code: values.code,
        newPassword: values.newPassword,
      }),

    onSuccess: () => {
      navigate("/login", {
        replace: true,
        state: {
          message:
            "Password reset successfully. Sign in with your new password.",
        },
      });
    },
  });

  const onSubmit = (values: ResetPasswordFormValues) => {
    resetPasswordMutation.mutate(values);
  };

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter the reset code sent to your email and choose a new password."
      footer={
        <>
          Remembered your password?{" "}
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
        className="space-y-3 sm:space-y-3"
      >
        {resetPasswordMutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm leading-5 text-danger"
          >
            <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{getErrorMessage(resetPasswordMutation.error)}</span>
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
          label="Reset code"
          placeholder="Enter 6-digit code"
          inputMode="numeric"
          maxLength={6}
          autoComplete="one-time-code"
          required
          error={errors.code?.message}
          {...register("code")}
        />

        <Input
          label="New password"
          type={showPassword ? "text" : "password"}
          placeholder="Create a new password"
          autoComplete="new-password"
          required
          hint="Use at least 8 characters."
          error={errors.newPassword?.message}
          leftIcon={<IconLock size={17} />}
          rightElement={
            <button
              type="button"
              onClick={() =>
                setShowPassword((current) => !current)
              }
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              aria-pressed={showPassword}
              className="rounded-md p-1 text-muted-text transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-brand"
            >
              {showPassword ? (
                <IconEyeOff size={18} />
              ) : (
                <IconEye size={18} />
              )}
            </button>
          }
          {...register("newPassword")}
        />

        <Input
          label="Confirm new password"
          type={showConfirmPassword ? "text" : "password"}
          placeholder="Enter your new password again"
          autoComplete="new-password"
          required
          error={errors.confirmPassword?.message}
          rightElement={
            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword((current) => !current)
              }
              aria-label={
                showConfirmPassword
                  ? "Hide confirmation password"
                  : "Show confirmation password"
              }
              aria-pressed={showConfirmPassword}
              className="rounded-md p-1 text-muted-text transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-brand"
            >
              {showConfirmPassword ? (
                <IconEyeOff size={18} />
              ) : (
                <IconEye size={18} />
              )}
            </button>
          }
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={resetPasswordMutation.isPending}
        >
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
