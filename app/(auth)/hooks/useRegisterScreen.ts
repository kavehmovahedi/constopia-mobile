import type { AxiosError } from 'axios';
import type { TFunction } from 'i18next';
import { useCallback, useState } from 'react';

import { showErrorToast } from '@/services/api';
import { getErrorMessage } from '@/services/api/error-handler';
import { useAuthStore } from '@/stores/auth-store';

export interface RegisterFormErrors {
  first_name?: string;
  last_name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
}

export function useRegisterScreen({ t }: { t: TFunction<'auth'> }) {
  const { register, isLoading } = useAuthStore();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterFormErrors>({});

  const clearError = useCallback((field: keyof RegisterFormErrors) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }, []);

  const validateForm = useCallback((): boolean => {
    const newErrors: RegisterFormErrors = {};
    const normalizedEmail = email.trim();

    if (!firstName.trim()) {
      newErrors.first_name = t('register.errors.firstNameRequired');
    }

    if (!lastName.trim()) {
      newErrors.last_name = t('register.errors.lastNameRequired');
    }

    if (!normalizedEmail) {
      newErrors.email = t('register.errors.emailRequired');
    } else if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      newErrors.email = t('register.errors.emailInvalid');
    }

    if (!password) {
      newErrors.password = t('register.errors.passwordRequired');
    } else if (password.length < 8) {
      newErrors.password = t('register.errors.passwordTooShort');
    }

    if (!passwordConfirmation) {
      newErrors.password_confirmation = t('register.errors.passwordConfirmationRequired');
    } else if (password !== passwordConfirmation) {
      newErrors.password_confirmation = t('register.errors.passwordsDoNotMatch');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [email, firstName, lastName, password, passwordConfirmation, t]);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleRegister = useCallback(async () => {
    if (!validateForm()) return;

    try {
      await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
    } catch (error) {
      const axiosError = error as AxiosError<{ errors?: Record<string, string[]> }>;

      if (axiosError.response?.status === 422 && axiosError.response.data?.errors) {
        const serverErrors = axiosError.response.data.errors;
        const formErrors: RegisterFormErrors = {};

        Object.entries(serverErrors).forEach(([field, messages]) => {
          if (messages.length > 0) {
            formErrors[field as keyof RegisterFormErrors] = messages[0];
          }
        });

        setErrors(formErrors);
        return;
      }

      const message = getErrorMessage(axiosError as any);
      showErrorToast(message, t('register.toast.registrationFailedTitle'));
      throw error;
    }
  }, [email, firstName, lastName, password, passwordConfirmation, register, t, validateForm]);

  return {
    isLoading,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    password,
    setPassword,
    passwordConfirmation,
    setPasswordConfirmation,
    showPassword,
    toggleShowPassword,
    errors,
    clearError,
    handleRegister,
  };
}
