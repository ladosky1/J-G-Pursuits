import { useState } from "react";
import axios from "axios";
import {
  IconEye,
  IconEyeOff,
  IconAlertCircle,
} from "@tabler/icons-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";

import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/useAuth";
import {
  loginSchema,
  type LoginFormValues,
} from "../schemas/authSchema";

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      "Unable to sign in. Please check your details and try again."
    );
  }

  return "Something went wrong. Please try again.";
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: login,

    onSuccess: () => {
      const state = location.state as {
        from?: { pathname?: string };
      } | null;

      const destination = state?.from?.pathname;

      navigate(
        destination && destination !== "/login"
          ? destination
          : "/dashboard",
        { replace: true },
      );
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to continue managing your jobs, gigs, and opportunities."
      footer={
        <>
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-brand transition-colors hover:text-brand-hover"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-5">
        {loginMutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-sm leading-5 text-danger"
          >
            <IconAlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />
            <span>{getErrorMessage(loginMutation.error)}</span>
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

        <div className="space-y-2">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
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

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-brand transition-colors hover:text-brand-hover"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <div className="pt-1">
          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={loginMutation.isPending}
          >
            Sign in
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
