
import { useState } from "react";
import axios from "axios";
import {
  IconAlertCircle,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";

import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import AuthLayout from "../components/AuthLayout";
import { authService } from "../services/authService";
import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/authSchema";

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      "Unable to create your account. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
};

const RegisterPage = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: (values: RegisterFormValues) =>
      authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
      }),

    onSuccess: (_, values) => {
      navigate("/verify-email", {
        state: { email: values.email },
      });
    },
  });

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(values);
  };

  return (
    <AuthLayout
      title="Create your account"
      description="Start organizing your job applications and gigs in one place."
      footer={
        <>
          Already have an account?{" "}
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
        className="space-y-3 sm:space-y-2.5"
      >
        {registerMutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm leading-5 text-danger"
          >
            <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{getErrorMessage(registerMutation.error)}</span>
          </div>
        )}

        <Input
          label="Full name"
          placeholder="Your name"
          autoComplete="name"
          required
          error={errors.name?.message}
          {...register("name")}
        />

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
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Create a password"
          autoComplete="new-password"
          required
          hint="Use at least 8 characters."
          error={errors.password?.message}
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
          {...register("password")}
        />

        <Input
          label="Confirm password"
          type={showConfirmPassword ? "text" : "password"}
          placeholder="Enter your password again"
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

        <div className="pt-0">
          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={registerMutation.isPending}
          >
            Create account
          </Button>
        </div>

        <p className="text-center text-xs leading-5 text-muted-text">
          By creating an account, you'll receive a verification code
          at your email address.
        </p>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
