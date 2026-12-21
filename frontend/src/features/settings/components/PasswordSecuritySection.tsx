
import { useState } from "react";
import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import {
  IconAlertCircle,
  IconCheck,
  IconDeviceDesktop,
  IconLock,
  IconShieldLock,
} from "@tabler/icons-react";

import Button from "../../../app/components/ui/Button";
import Card from "../../../app/components/ui/Card";
import Input from "../../../app/components/ui/Input";
import Modal from "../../../app/components/ui/Modal";

import { useAuth } from "../../auth/context/useAuth";
import { authService } from "../../auth/services/authService";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "../../auth/schemas/authSchema";

import {
  useSessions,
  useRevokeSession,
  useRevokeAllSessions,
} from "../hooks/useSessions";

type ActiveModal = "password" | "sessions" | null;

const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  return fallback;
};

const formatAccountDate = (date: string): string => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const PasswordSecuritySection = () => {
  const { user, logout, clearAuth } = useAuth();
  const navigate = useNavigate();

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: ChangePasswordFormValues) =>
      authService.changePassword({
        currentPassword,
        newPassword,
      }),

    onSuccess: async () => {
      try {
        await logout();
      } finally {
        navigate("/login", { replace: true });
      }
    },
  });

  const {
    data: sessionsData,
    isLoading: isSessionsLoading,
    isError: isSessionsError,
    refetch: refetchSessions,
  } = useSessions(user?.id);

  const revokeSessionMutation = useRevokeSession(user?.id);
  const revokeAllSessionsMutation = useRevokeAllSessions();

  const isSessionActionPending =
    revokeSessionMutation.isPending || revokeAllSessionsMutation.isPending;

  const closeModal = () => {
    if (changePasswordMutation.isPending || isSessionActionPending) {
      return;
    }

    setActiveModal(null);
    reset();
    changePasswordMutation.reset();
    revokeSessionMutation.reset();
    revokeAllSessionsMutation.reset();
  };

  const onSubmit = (values: ChangePasswordFormValues) => {
    changePasswordMutation.mutate(values);
  };

  const handleRevokeSession = (
    sessionId: string,
    isCurrent: boolean,
  ) => {
    revokeSessionMutation.mutate(
      { sessionId, isCurrent },
      {
        onSuccess: () => {
          if (isCurrent) {
            clearAuth();
            navigate("/login", { replace: true });
          }
        },
      },
    );
  };

  const handleRevokeAllSessions = () => {
    const confirmed = window.confirm(
      "Are you sure you want to revoke all active sessions? This will sign you out on this device and all other devices.",
    );

    if (!confirmed) return;

    revokeAllSessionsMutation.mutate(undefined, {
      onSuccess: () => {
        clearAuth();
        navigate("/login", { replace: true });
      },
    });
  };

  const sessionMutationError =
    revokeSessionMutation.isError || revokeAllSessionsMutation.isError
      ? getErrorMessage(
          revokeSessionMutation.error ?? revokeAllSessionsMutation.error,
          "Unable to update active sessions. Please try again.",
        )
      : null;

  const sessions = sessionsData?.sessions ?? [];

  return (
    <>
      <Card padding="lg">
        <div className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-secondary text-text-secondary">
              <IconShieldLock size={20} />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-semibold text-text-primary">
                Password and security
              </h2>
              <p className="mt-1 text-sm leading-6 text-text-secondary">
                Manage your password and control which devices have access to
                your account.
              </p>
            </div>
          </div>

          <div className="divide-y divide-border rounded-xl border border-border">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <IconLock
                  size={19}
                  className="mt-0.5 shrink-0 text-text-secondary"
                />

                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Password
                  </p>
                  <p className="mt-1 text-xs leading-5 text-text-secondary">
                    Change your password to keep your account secure.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveModal("password")}
              >
                Change password
              </Button>
            </div>

            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <IconDeviceDesktop
                  size={19}
                  className="mt-0.5 shrink-0 text-text-secondary"
                />

                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Active sessions
                  </p>
                  <p className="mt-1 text-xs leading-5 text-text-secondary">
                    Review and revoke devices currently signed in to your
                    account.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveModal("sessions");
                  void refetchSessions();
                }}
              >
                Manage sessions
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Modal
        opened={activeModal === "password"}
        onClose={closeModal}
        title="Change password"
        description="Enter your current password and choose a new one."
        size="md"
        fitContent
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {changePasswordMutation.isError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
            >
              <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>
                {getErrorMessage(
                  changePasswordMutation.error,
                  "Unable to change password. Please try again.",
                )}
              </span>
            </div>
          )}

          <div className="space-y-4">
            <Input
              label="Current password"
              type="password"
              placeholder="Enter your current password"
              autoComplete="current-password"
              error={errors.currentPassword?.message}
              {...register("currentPassword")}
            />

            <Input
              label="New password"
              type="password"
              placeholder="Enter your new password"
              autoComplete="new-password"
              error={errors.newPassword?.message}
              {...register("newPassword")}
            />

            <Input
              label="Confirm new password"
              type="password"
              placeholder="Confirm your new password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />
          </div>

          <div className="rounded-lg border border-border bg-surface-secondary p-3">
            <p className="text-xs leading-5 text-text-secondary">
              Changing your password will sign you out of all active sessions.
              You will need to sign in again using your new password.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              disabled={changePasswordMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              leftIcon={<IconCheck size={16} />}
              loading={changePasswordMutation.isPending}
              disabled={changePasswordMutation.isPending}
            >
              Update password
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        opened={activeModal === "sessions"}
        onClose={closeModal}
        title="Active sessions"
        description="Review devices currently signed in to your account."
        size="lg"
        fitContent
      >
        <div className="space-y-4">
          {sessionMutationError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
            >
              <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{sessionMutationError}</span>
            </div>
          )}

          {isSessionsLoading && (
            <div className="rounded-lg border border-border p-5 text-center text-sm text-text-secondary">
              Loading active sessions...
            </div>
          )}

          {isSessionsError && (
            <div className="space-y-3 rounded-lg border border-danger/30 bg-danger/10 p-4">
              <p className="text-sm text-danger">
                Unable to load your active sessions. Please try again.
              </p>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void refetchSessions()}
              >
                Try again
              </Button>
            </div>
          )}

          {!isSessionsLoading &&
            !isSessionsError &&
            sessions.length === 0 && (
              <div className="rounded-lg border border-border p-5 text-center">
                <IconDeviceDesktop
                  size={24}
                  className="mx-auto text-text-secondary"
                />
                <p className="mt-2 text-sm font-medium text-text-primary">
                  No active sessions found
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  There are no other active sessions to manage.
                </p>
              </div>
            )}

          {!isSessionsLoading && !isSessionsError && sessions.length > 0 && (
            <div className="divide-y divide-border rounded-xl border border-border">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
                      <IconDeviceDesktop size={18} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-text-primary">
                          {session.isCurrent
                            ? "This device"
                            : "Other session"}
                        </p>

                        {session.isCurrent && (
                          <span className="rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                            Current
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-text-secondary">
                        Started: {formatAccountDate(session.createdAt)}
                      </p>

                      <p className="mt-1 text-xs text-text-secondary">
                        Expires: {formatAccountDate(session.expiresAt)}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={isSessionActionPending}
                    loading={
                      revokeSessionMutation.isPending &&
                      revokeSessionMutation.variables?.sessionId ===
                        session.id
                    }
                    onClick={() =>
                      handleRevokeSession(session.id, session.isCurrent)
                    }
                  >
                    Revoke session
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="danger"
              disabled={isSessionActionPending || sessions.length === 0}
              loading={revokeAllSessionsMutation.isPending}
              onClick={handleRevokeAllSessions}
            >
              Revoke all sessions
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              disabled={isSessionActionPending}
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default PasswordSecuritySection;
