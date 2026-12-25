import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { IconAlertCircle, IconTrash } from "@tabler/icons-react";

import Button from "../../../app/components/ui/Button";
import Card from "../../../app/components/ui/Card";
import Input from "../../../app/components/ui/Input";
import Modal from "../../../app/components/ui/Modal";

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

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(
    null,
  );

  const deleteAccountMutation = useDeleteAccount();

  const openDeleteModal = () => {
    setDeletePassword("");
    setDeleteAccountError(null);
    deleteAccountMutation.reset();
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleteAccountMutation.isPending) return;

    setDeleteModalOpen(false);
    setDeletePassword("");
    setDeleteAccountError(null);
    deleteAccountMutation.reset();
  };

  const handleDeleteAccount = () => {
    setDeleteAccountError(null);

    if (!deletePassword.trim()) {
      setDeleteAccountError("Enter your current password to continue.");
      return;
    }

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
    <>
      <div className="mx-auto w-full max-w-5xl space-y-8 pb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Preferences
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-primary-text sm:text-3xl">
            Settings
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary-text">
            Manage your account details, security, and personal information.
          </p>
        </div>

        <div className="space-y-6">
          <AccountInformationSection />

          <PasswordSecuritySection />

          <Card padding="lg">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-danger/20 bg-danger/10 text-danger">
                  <IconTrash size={19} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-danger">
                    Delete account
                  </h2>
                  <p className="mt-1 max-w-xl text-sm leading-6 text-secondary-text">
                    Permanently delete your account and associated data. This
                    action cannot be undone.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={openDeleteModal}
              >
                Delete account
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        opened={deleteModalOpen}
        onClose={closeDeleteModal}
        title="Delete your account?"
        description="This action is permanent and cannot be undone."
        size="md"
        fitContent
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4">
            <IconAlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-danger"
            />

            <div>
              <p className="text-sm font-semibold text-danger">
                You are about to permanently delete your account.
              </p>
              <p className="mt-1 text-xs leading-5 text-secondary-text">
                Your account, opportunities, categories, and active sessions
                will be deleted. You will lose access to this data.
              </p>
            </div>
          </div>

          {deleteAccountError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
            >
              <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{deleteAccountError}</span>
            </div>
          )}

          <Input
            label="Current password"
            type="password"
            placeholder="Enter your current password"
            autoComplete="current-password"
            value={deletePassword}
            onChange={(event) => setDeletePassword(event.currentTarget.value)}
            disabled={deleteAccountMutation.isPending}
          />

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeDeleteModal}
              disabled={deleteAccountMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="danger"
              loading={deleteAccountMutation.isPending}
              disabled={
                deleteAccountMutation.isPending || !deletePassword.trim()
              }
              onClick={handleDeleteAccount}
            >
              Permanently delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default SettingsPage;
