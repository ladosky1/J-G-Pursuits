import { useEffect, useState } from "react";
import axios from "axios";

import {
  Alert,
  Button,
  Card,
  Divider,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";

import {
  IconAlertCircle,
  IconCheck,
  IconMail,
  IconUser,
} from "@tabler/icons-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";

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

const AccountInformationSection = () => {
  const { user, updateUser } = useAuth();

  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSuccess, setNameSuccess] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);
  const [isEmailVerificationPending, setIsEmailVerificationPending] =
    useState(false);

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
      setNameSuccess("Display name updated.");
    },

    onError: (error: unknown) => {
      setNameSuccess(null);
      setNameError(getErrorMessage(error));
    },
  });

  const onNameSubmit = (values: UpdateNameFormValues) => {
    setNameError(null);
    setNameSuccess(null);
    updateNameMutation.mutate(values);
  };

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
      setEmailSuccess(null);
      setEmailError(getErrorMessage(error));
    },
  });

  const verifyEmailChangeMutation = useMutation({
    mutationFn: async (values: VerifyEmailChangeFormValues) => {
      await authService.verifyEmailChange(values);

      // The verification endpoint returns a message, not the updated user.
      return authService.getCurrentUser();
    },

    onSuccess: (updatedUser) => {
      updateUser(updatedUser);

      setEmailError(null);
      setEmailSuccess("Email address updated successfully.");
      setIsEmailVerificationPending(false);

      resetEmailForm();
      resetEmailCodeForm();
    },

    onError: (error: unknown) => {
      setEmailSuccess(null);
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
    setEmailSuccess(null);
    verifyEmailChangeMutation.mutate(values);
  };

  return (
    <Card withBorder radius="md" p="lg">
      <Stack gap="md">
        <Stack gap={4}>
          <Title order={4}>
            <IconUser
              size={19}
              style={{ verticalAlign: "middle", marginRight: 8 }}
            />
            Account information
          </Title>

          <Text size="sm" c="dimmed">
            Your registered account details.
          </Text>
        </Stack>

        <Divider />

        <form onSubmit={handleNameSubmit(onNameSubmit)}>
          <Stack gap="sm">
            <TextInput
              label="Display name"
              placeholder="Enter your display name"
              autoComplete="name"
              maxLength={80}
              {...registerName("name")}
              error={nameErrors.name?.message}
            />

            {nameError && (
              <Alert
                icon={<IconAlertCircle size={18} />}
                color="red"
                variant="light"
                radius="md"
              >
                {nameError}
              </Alert>
            )}

            {nameSuccess && (
              <Alert
                icon={<IconCheck size={18} />}
                color="green"
                variant="light"
                radius="md"
              >
                {nameSuccess}
              </Alert>
            )}

            <Button
              type="submit"
              color="brand"
              loading={updateNameMutation.isPending}
              disabled={updateNameMutation.isPending}
            >
              Save display name
            </Button>
          </Stack>
        </form>

        <Stack gap="md">
          <Stack gap="xs">
            <Text size="xs" c="dimmed" fw={600}>
              CURRENT EMAIL ADDRESS
            </Text>
            <Text fw={500}>{user?.email ?? "—"}</Text>
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Text fw={500} size="sm">
              Change email address
            </Text>
            <Text size="xs" c="dimmed">
              A verification code will be sent to your new email address.
            </Text>
          </Stack>

          {emailError && (
            <Alert
              icon={<IconAlertCircle size={18} />}
              color="red"
              variant="light"
              radius="md"
            >
              {emailError}
            </Alert>
          )}

          {emailSuccess && (
            <Alert
              icon={<IconCheck size={18} />}
              color="green"
              variant="light"
              radius="md"
            >
              {emailSuccess}
            </Alert>
          )}

          {!isEmailVerificationPending ? (
            <form onSubmit={handleEmailSubmit(onEmailSubmit)}>
              <Stack gap="sm">
                <TextInput
                  label="New email address"
                  placeholder="Enter your new email"
                  type="email"
                  autoComplete="email"
                  {...registerEmail("newEmail")}
                  error={emailErrors.newEmail?.message}
                />

                <Button
                  type="submit"
                  color="brand"
                  leftSection={<IconMail size={16} />}
                  loading={requestEmailChangeMutation.isPending}
                  disabled={requestEmailChangeMutation.isPending}
                >
                  Send verification code
                </Button>
              </Stack>
            </form>
          ) : (
            <form onSubmit={handleEmailCodeSubmit(onEmailCodeSubmit)}>
              <Stack gap="sm">
                <TextInput
                  label="Verification code"
                  placeholder="Enter your 6-digit code"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  {...registerEmailCode("code")}
                  error={emailCodeErrors.code?.message}
                />

                <Button
                  type="submit"
                  color="brand"
                  loading={verifyEmailChangeMutation.isPending}
                  disabled={verifyEmailChangeMutation.isPending}
                >
                  Verify new email
                </Button>
              </Stack>
            </form>
          )}
        </Stack>

        <Stack gap="xs">
          <Text size="xs" c="dimmed" fw={600}>
            MEMBER SINCE
          </Text>
          <Text fw={500}>
            {user?.createdAt ? formatAccountDate(user.createdAt) : "—"}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
};

export default AccountInformationSection;
