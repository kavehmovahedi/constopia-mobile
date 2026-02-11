import type { AxiosError } from 'axios';
import type { TFunction } from 'i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { showErrorToast, type ApiErrorResponse } from '@/services/api';
import { getErrorMessage } from '@/services/api/error-handler';
import { biometricLogin, checkBiometricAvailability, isBiometricLoginEnabled } from '@/services/auth/biometric';
import { useAuthStore } from '@/stores/auth-store';

export interface LoginFormErrors {
  email?: string;
  password?: string;
}

export function useLoginScreen({ t }: { t: TFunction<'auth'> }) {
  const { login, loginWithSocial, isLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricType, setBiometricType] = useState('');

  useEffect(() => {
    let mounted = true;

    async function checkBiometric() {
      const availability = await checkBiometricAvailability();
      if (!mounted) return;

      setBiometricAvailable(availability.available);
      setBiometricType(availability.displayName);

      const enabled = await isBiometricLoginEnabled();
      if (!mounted) return;

      setBiometricEnabled(enabled);
    }

    checkBiometric();

    return () => {
      mounted = false;
    };
  }, []);

  const clearError = useCallback((field: keyof LoginFormErrors) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }, []);

  const validateForm = useCallback((): boolean => {
    const newErrors: LoginFormErrors = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      newErrors.email = t('login.errors.emailRequired');
    } else if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      newErrors.email = t('login.errors.emailInvalid');
    }

    if (!password) {
      newErrors.password = t('login.errors.passwordRequired');
    } else if (password.length < 8) {
      newErrors.password = t('login.errors.passwordTooShort');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [email, password, t]);

  const handleLogin = useCallback(async () => {
    if (!validateForm()) return;

    try {
      await login({ email: email.trim(), password });
    } catch (error) {
      const message = getErrorMessage(error as AxiosError<ApiErrorResponse>);
      console.error('Login error:', error);
      showErrorToast(message, t('login.toast.loginFailedTitle'));
      throw error;
    }
  }, [email, login, password, t, validateForm]);

  const handleSocialLogin = useCallback(
    async (provider: 'google' | 'linkedin') => {
      try {
        await loginWithSocial(provider);
      } catch (error) {
        const message = error instanceof Error ? error.message : t('login.errors.socialLoginFailed');
        showErrorToast(message, t('login.toast.loginFailedTitle'));
        throw error;
      }
    },
    [loginWithSocial, t]
  );

  const handleBiometricLogin = useCallback(async () => {
    try {
      await biometricLogin();
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : t('login.errors.biometricLoginFailed'),
        t('login.toast.authFailedTitle')
      );
      throw error;
    }
  }, [t]);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const biometricIconName = useMemo(() => {
    return biometricType.includes('Face') ? 'scan' : 'finger-print';
  }, [biometricType]);

  return {
    isLoading,
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    toggleShowPassword,
    errors,
    clearError,
    biometricAvailable,
    biometricEnabled,
    biometricType,
    biometricIconName,
    handleLogin,
    handleSocialLogin,
    handleBiometricLogin,
  };
}
