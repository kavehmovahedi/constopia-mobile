import type { AxiosError } from 'axios';
import type { TFunction } from 'i18next';
import { useCallback, useState } from 'react';

import { showErrorToast, showSuccessToast, type ApiErrorResponse } from '@/services/api';
import { getErrorMessage } from '@/services/api/error-handler';
import { forgotPassword } from '@/services/auth';

export function useForgotPasswordScreen({ t }: { t: TFunction<'auth'> }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validateEmail = useCallback((): boolean => {
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setError(t('forgotPassword.errors.emailRequired'));
      return false;
    }

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError(t('forgotPassword.errors.emailInvalid'));
      return false;
    }

    setError('');
    return true;
  }, [email, t]);

  const handleSubmit = useCallback(async () => {
    if (!validateEmail()) return;

    setIsLoading(true);

    try {
      await forgotPassword({ email: email.trim() });
      setIsSuccess(true);
      showSuccessToast(t('forgotPassword.toast.resetSentMessage'), t('forgotPassword.toast.resetSentTitle'));
    } catch (err) {
      const message = getErrorMessage(err as AxiosError<ApiErrorResponse>);
      showErrorToast(message, t('forgotPassword.toast.requestFailedTitle'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [email, t, validateEmail]);

  const handleRetry = useCallback(() => {
    setIsSuccess(false);
    setEmail('');
    setError('');
  }, []);

  return {
    email,
    setEmail,
    error,
    clearError: () => setError(''),
    isLoading,
    isSuccess,
    setIsSuccess,
    handleSubmit,
    handleRetry,
  };
}
