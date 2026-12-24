import axios from "axios";
import { IconAlertCircle, IconMail } from "@tabler/icons-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";

import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import AuthLayout from "../components/AuthLayout";
import { authService } from "../services/authService";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../schemas/authSchema";

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      "Unable to process your request. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
};

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: (values: ForgotPasswordFormValues) =>
      authService.forgotPassword(values),

    onSuccess: (_, values) => {
      navigate("/reset-password", {
        state: { email: values.email },
      });
    },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    forgotPasswordMutation.mutate(values);
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter the email address associated with your account. If eligible, we'll send you a password reset code."
      footer={
        <>
          Remember your password?{" "}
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
        {forgotPasswordMutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm leading-5 text-danger"
          >
            <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{getErrorMessage(forgotPasswordMutation.error)}</span>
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
          leftIcon={<IconMail size={17} />}
          error={errors.email?.message}
          {...register("email")}
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={forgotPasswordMutation.isPending}
        >
          Send reset code
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
