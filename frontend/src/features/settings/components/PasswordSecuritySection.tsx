import axios from "axios";

import {
  Alert,
  Button,
  Card,
  Divider,
  PasswordInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";

import {
  IconAlertCircle,
  IconCheck,
  IconLock,
} from "@tabler/icons-react";

import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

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

  const {
    register,
    handleSubmit,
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

  const onSubmit = (values: ChangePasswordFormValues) => {
    changePasswordMutation.mutate(values);
  };

  const {
    data: sessionsData,
    isLoading: isSessionsLoading,
    isError: isSessionsError,
  } = useSessions(user?.id);

  const revokeSessionMutation = useRevokeSession(user?.id);
  const revokeAllSessionsMutation = useRevokeAllSessions();

  const sessionMutationError =
    revokeSessionMutation.isError || revokeAllSessionsMutation.isError
      ? getErrorMessage(
          revokeSessionMutation.error ?? revokeAllSessionsMutation.error,
          "Unable to update active sessions. Please try again.",
        )
      : null;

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

  return (
    <Card withBorder radius="md" p="lg">
      <Stack gap="md">
        <Stack gap={4}>
          <Title order={4}>
            <IconLock
              size={19}
              style={{ verticalAlign: "middle", marginRight: 8 }}
            />
            Password and security
          </Title>

          <Text size="sm" c="dimmed">
            Update your password to keep your account secure.
          </Text>
        </Stack>

        <Divider />

        {changePasswordMutation.isError && (
          <Alert
            icon={<IconAlertCircle size={18} />}
            color="red"
            variant="light"
            radius="md"
          >
            {getErrorMessage(
              changePasswordMutation.error,
              "Unable to change password. Please try again.",
            )}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack gap="md">
            <PasswordInput
              label="Current password"
              placeholder="Enter your current password"
              autoComplete="current-password"
              {...register("currentPassword")}
              error={errors.currentPassword?.message}
            />

            <PasswordInput
              label="New password"
              placeholder="Enter your new password"
              autoComplete="new-password"
              {...register("newPassword")}
              error={errors.newPassword?.message}
            />

            <PasswordInput
              label="Confirm new password"
              placeholder="Confirm your new password"
              autoComplete="new-password"
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
            />

            <Button
              type="submit"
              color="brand"
              leftSection={<IconCheck size={16} />}
              loading={changePasswordMutation.isPending}
              disabled={changePasswordMutation.isPending}
            >
              Update password
            </Button>
          </Stack>
        </form>

        <Text size="xs" c="dimmed">
          Changing your password will sign you out of all active
          sessions. You will need to sign in again using your new
          password.
        </Text>

        <Card withBorder radius="md" p="lg">
          <Stack gap="md">
            <Title order={4}>Active sessions</Title>

            <Text size="sm" c="dimmed">
              Manage devices currently signed in to your account.
            </Text>

            <Divider />

            {sessionMutationError && (
              <Alert
                icon={<IconAlertCircle size={18} />}
                color="red"
                variant="light"
              >
                {sessionMutationError}
              </Alert>
            )}

            {isSessionsLoading && (
              <Text size="sm" c="dimmed">
                Loading active sessions...
              </Text>
            )}

            {isSessionsError && (
              <Alert color="red" variant="light">
                Unable to load your active sessions. Please try again.
              </Alert>
            )}

            {!isSessionsLoading &&
              !isSessionsError &&
              sessionsData?.sessions.map((session) => (
                <Stack key={session.id} gap="xs">
                  <Text fw={600}>
                    {session.isCurrent
                      ? "This device (Current session)"
                      : "Other Session"}
                  </Text>

                  <Text size="xs" c="dimmed">
                    Started: {formatAccountDate(session.createdAt)}
                  </Text>

                  <Text size="xs" c="dimmed">
                    Expires: {formatAccountDate(session.expiresAt)}
                  </Text>

                  <Button
                    color="red"
                    variant="light"
                    size="xs"
                    disabled={revokeSessionMutation.isPending}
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

                  <Divider />
                </Stack>
              ))}

            {!isSessionsLoading &&
              !isSessionsError &&
              sessionsData?.sessions.length === 0 && (
                <Text size="sm" c="dimmed">
                  No active sessions found.
                </Text>
              )}

            <Button
              color="red"
              variant="outline"
              disabled={
                revokeAllSessionsMutation.isPending ||
                !sessionsData?.sessions.length
              }
              loading={revokeAllSessionsMutation.isPending}
              onClick={handleRevokeAllSessions}
            >
              Revoke all sessions
            </Button>
          </Stack>
        </Card>
      </Stack>
    </Card>
  );
};

export default PasswordSecuritySection;
