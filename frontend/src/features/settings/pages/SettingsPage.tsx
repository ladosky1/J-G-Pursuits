import { useState } from "react";
import axios from "axios";

import {
  Alert,
  Button,
  Card,
  Container,
  Divider,
  PasswordInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";

import { IconAlertCircle } from "@tabler/icons-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/useAuth";

import { useDeleteAccount } from "../hooks/useDeleteAccount";
import AccountInformationSection from "../components/AccountInformationSection";
import PasswordSecuritySection from "../components/PasswordSecuritySection";

const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  return fallback;
};

const SettingsPage = () => {
  const { clearAuth } = useAuth();
  const navigate = useNavigate();

  const [deletePassword, setDeletePassword] = useState("");
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(
    null,
  );

  const deleteAccountMutation = useDeleteAccount();

  const handleDeleteAccount = () => {
    setDeleteAccountError(null);

    if (!deletePassword.trim()) {
      setDeleteAccountError("Enter your current password to continue.");
      return;
    }

    const confirmed = window.confirm(
      "This action is permanent. Your account, opportunities, categories, and active sessions will be deleted. Are you sure you want to continue?",
    );

    if (!confirmed) return;

    deleteAccountMutation.mutate(
      { currentPassword: deletePassword },
      {
        onSuccess: () => {
          clearAuth();
          navigate("/login", { replace: true });
        },
        onError: (error: unknown) => {
          setDeleteAccountError(
            getErrorMessage(
              error,
              "Unable to delete your account. Please try again.",
            ),
          );
        },
      },
    );
  };

  return (
    <Container size="lg" py="md">
      <Stack gap="xl">
        <Stack gap={4}>
          <Title order={2}>Settings</Title>
          <Text c="dimmed" size="sm">
            Manage your account and security preferences.
          </Text>
        </Stack>

        <AccountInformationSection />

        <PasswordSecuritySection />

        <Card withBorder radius="md" p="lg">
          <Stack gap="md">
            <Title order={4} c="red">
              Delete account
            </Title>

            <Text size="sm" c="dimmed">
              Permanently delete your account and associated data.
              This action cannot be undone.
            </Text>

            <Divider />

            {deleteAccountError && (
              <Alert
                icon={<IconAlertCircle size={18} />}
                color="red"
                variant="light"
              >
                {deleteAccountError}
              </Alert>
            )}

            <PasswordInput
              label="Current password"
              placeholder="Enter your current password"
              autoComplete="current-password"
              value={deletePassword}
              onChange={(event) =>
                setDeletePassword(event.currentTarget.value)
              }
              disabled={deleteAccountMutation.isPending}
            />

            <Button
              color="red"
              variant="filled"
              loading={deleteAccountMutation.isPending}
              disabled={
                deleteAccountMutation.isPending || !deletePassword.trim()
              }
              onClick={handleDeleteAccount}
            >
              Permanently delete account
            </Button>
          </Stack>
        </Card>
      </Stack>
    </Container>
  );
};

export default SettingsPage;
