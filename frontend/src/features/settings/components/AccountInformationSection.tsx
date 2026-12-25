
import { useEffect, useState } from "react";
import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  IconAlertCircle,
  IconCheck,
  IconChevronRight,
  IconMail,
  IconUser,
} from "@tabler/icons-react";

import Card from "../../../app/components/ui/Card";
import Button from "../../../app/components/ui/Button";
import Input from "../../../app/components/ui/Input";
import Modal from "../../../app/components/ui/Modal";

import { useAuth } from "../../auth/context/useAuth";
import { authService } from "../../auth/services/authService";

import {
  updateNameSchema,
  requestEmailChangeSchema,
  verifyEmailChangeSchema,
  type UpdateNameFormValues,
  type RequestEmailChangeFormValues,
  type VerifyEmailChangeFormValues,
} from "../../auth/schemas/authSchema";

type ActiveModal = "name" | "email" | null;

const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  return fallback;
};

const AccountInformationSection = () => {
  const { user, updateUser } = useAuth();

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [isEmailVerificationPending, setIsEmailVerificationPending] =
    useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  // Display name form
  const {
    register: registerName,
    handleSubmit: handleNameSubmit,
    reset: resetNameForm,
    formState: { errors: nameErrors },
  } = useForm<UpdateNameFormValues>({
    resolver: zodResolver(updateNameSchema),
    defaultValues: {
      name: user?.name ?? "",
    },
  });

  useEffect(() => {
    resetNameForm({ name: user?.name ?? "" });
  }, [user?.name, resetNameForm]);

  const updateNameMutation = useMutation({
    mutationFn: (values: UpdateNameFormValues) =>
      authService.updateName(values),

    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      resetNameForm({ name: updatedUser.name });
      setNameError(null);
      setActiveModal(null);
    },

    onError: (error: unknown) => {
      setNameError(getErrorMessage(error));
    },
  });

  const onNameSubmit = (values: UpdateNameFormValues) => {
    setNameError(null);
    updateNameMutation.mutate(values);
  };

  // Email forms
  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    reset: resetEmailForm,
    formState: { errors: emailErrors },
  } = useForm<RequestEmailChangeFormValues>({
    resolver: zodResolver(requestEmailChangeSchema),
    defaultValues: {
      newEmail: "",
    },
  });

  const {
    register: registerEmailCode,
    handleSubmit: handleEmailCodeSubmit,
    reset: resetEmailCodeForm,
    formState: { errors: emailCodeErrors },
  } = useForm<VerifyEmailChangeFormValues>({
    resolver: zodResolver(verifyEmailChangeSchema),
    defaultValues: {
      code: "",
    },
  });

  const requestEmailChangeMutation = useMutation({
    mutationFn: (values: RequestEmailChangeFormValues) =>
      authService.requestEmailChange(values),

    onSuccess: (response) => {
      setEmailError(null);
      setEmailSuccess(response.message);
      setIsEmailVerificationPending(true);
      resetEmailCodeForm();
    },

    onError: (error: unknown) => {
      setEmailError(getErrorMessage(error));
    },
  });

  const verifyEmailChangeMutation = useMutation({
    mutationFn: async (values: VerifyEmailChangeFormValues) => {
      await authService.verifyEmailChange(values);
      return authService.getCurrentUser();
    },

    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      setEmailError(null);
      setEmailSuccess(null);
      closeModal();
    },

    onError: (error: unknown) => {
      setEmailError(getErrorMessage(error));
    },
  });

  const onEmailSubmit = (values: RequestEmailChangeFormValues) => {
    setEmailError(null);
    setEmailSuccess(null);
    requestEmailChangeMutation.mutate(values);
  };

  const onEmailCodeSubmit = (values: VerifyEmailChangeFormValues) => {
    setEmailError(null);
    verifyEmailChangeMutation.mutate(values);
  };

  const closeModal = () => {
    if (
      updateNameMutation.isPending ||
      requestEmailChangeMutation.isPending ||
      verifyEmailChangeMutation.isPending
    ) {
      return;
    }

    setActiveModal(null);
    setIsEmailVerificationPending(false);
    setNameError(null);
    setEmailError(null);
    setEmailSuccess(null);
    resetNameForm({ name: user?.name ?? "" });
    resetEmailForm();
    resetEmailCodeForm();
  };

  const openNameModal = () => {
    resetNameForm({ name: user?.name ?? "" });
    setNameError(null);
    setActiveModal("name");
  };

  const openEmailModal = () => {
    resetEmailForm();
    resetEmailCodeForm();
    setIsEmailVerificationPending(false);
    setEmailError(null);
    setEmailSuccess(null);
    setActiveModal("email");
  };

  return (
    <>
      <Card padding="lg">
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <IconUser size={19} className="text-brand" />
              <h2 className="text-base font-bold text-primary-text">
                Account information
              </h2>
            </div>
            <p className="mt-1 text-sm text-secondary-text">
              Manage the personal details associated with your account.
            </p>
          </div>

          <div className="divide-y divide-border">
            <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-elevated text-secondary-text">
                  <IconUser size={19} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary-text">
                    Display name
                  </p>
                  <p className="mt-1 wrap-break-word text-sm text-secondary-text">
                    {user?.name || "Not set"}
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={openNameModal}
                rightIcon={<IconChevronRight size={15} />}
                className="w-full sm:w-auto"
              >
                Edit name
              </Button>
            </div>

            <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-elevated text-secondary-text">
                  <IconMail size={19} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary-text">
                    Email address
                  </p>
                  <p className="mt-1 break-all text-sm text-secondary-text">
                    {user?.email || "Not set"}
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={openEmailModal}
                rightIcon={<IconChevronRight size={15} />}
                className="w-full sm:w-auto"
              >
                Change email
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Display name modal */}
      <Modal
        opened={activeModal === "name"}
        onClose={closeModal}
        title="Update display name"
        description="Change the name displayed across your J&GPursuits account."
        size="sm"
        fitContent
      >
        <form onSubmit={handleNameSubmit(onNameSubmit)}>
          <div className="space-y-5">
            {nameError && (
              <div className="flex gap-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
                <IconAlertCircle size={18} className="shrink-0" />
                <p>{nameError}</p>
              </div>
            )}

            <Input
              label="Display name"
              placeholder="Enter your display name"
              autoComplete="name"
              maxLength={80}
              autoFocus
              {...registerName("name")}
              error={nameErrors.name?.message}
            />

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={closeModal}
                disabled={updateNameMutation.isPending}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={updateNameMutation.isPending}
              >
                Save changes
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Email change modal */}
      <Modal
        opened={activeModal === "email"}
        onClose={closeModal}
        title={
          isEmailVerificationPending
            ? "Verify new email"
            : "Change email address"
        }
        description={
          isEmailVerificationPending
            ? "Enter the verification code sent to your new email address."
            : "We'll send a verification code to the new email address."
        }
        size="sm"
        fitContent
      >
        <div className="space-y-5">
          {emailError && (
            <div className="flex gap-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
              <IconAlertCircle size={18} className="shrink-0" />
              <p>{emailError}</p>
            </div>
          )}

          {emailSuccess && (
            <div className="flex gap-2 rounded-xl border border-success/30 bg-success/10 p-3 text-sm text-success">
              <IconCheck size={18} className="shrink-0" />
              <p>{emailSuccess}</p>
            </div>
          )}

          {!isEmailVerificationPending ? (
            <form onSubmit={handleEmailSubmit(onEmailSubmit)}>
              <div className="space-y-5">
                <div className="rounded-xl border border-border bg-background p-3">
                  <p className="text-xs font-medium text-muted-text">
                    CURRENT EMAIL
                  </p>
                  <p className="mt-1 break-all text-sm text-primary-text">
                    {user?.email ?? "—"}
                  </p>
                </div>

                <Input
                  label="New email address"
                  placeholder="Enter your new email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  {...registerEmail("newEmail")}
                  error={emailErrors.newEmail?.message}
                />

                <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeModal}
                    disabled={requestEmailChangeMutation.isPending}
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    loading={requestEmailChangeMutation.isPending}
                  >
                    Send verification code
                  </Button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleEmailCodeSubmit(onEmailCodeSubmit)}>
              <div className="space-y-5">
                <Input
                  label="Verification code"
                  placeholder="Enter your 6-digit code"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  {...registerEmailCode("code")}
                  error={emailCodeErrors.code?.message}
                />

                <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeModal}
                    disabled={verifyEmailChangeMutation.isPending}
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    loading={verifyEmailChangeMutation.isPending}
                  >
                    Verify email
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </Modal>
    </>
  );
};

export default AccountInformationSection;
