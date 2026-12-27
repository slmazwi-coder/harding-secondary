import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const getPublicConfig = () => {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  return url && anonKey ? { url, anonKey } : null;
};

export const isSupabaseConfigured = () => getPublicConfig() !== null;

export const getAllowedStaffEmails = (): string[] => {
  const configuredEmails = import.meta.env.VITE_STAFF_LOGIN_EMAILS
    || import.meta.env.VITE_STAFF_LOGIN_EMAIL
    || '';
  return configuredEmails
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
};

export const isAllowedStaffEmail = (email: string | undefined) =>
  Boolean(email && getAllowedStaffEmails().includes(email.trim().toLowerCase()));

let client: SupabaseClient | undefined;

export const getSupabaseClient = (): SupabaseClient => {
  const config = getPublicConfig();
  if (!config) {
    throw new Error('Staff authentication is not configured. Please contact the school office.');
  }

  client ??= createClient(config.url, config.anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });

  return client;
};

export interface PasswordResetStart {
  resetToken: string;
  maskedPhone: string;
}

export const startStaffPasswordReset = async (): Promise<PasswordResetStart> => {
  const response = await callPasswordResetFunction({ action: 'send' });
  if (typeof response.resetToken !== 'string' || typeof response.maskedPhone !== 'string') {
    throw new Error('The OTP service returned an invalid response. Please try again later.');
  }

  return { resetToken: response.resetToken, maskedPhone: response.maskedPhone };
};

export const completeStaffPasswordReset = async (
  resetToken: string,
  code: string,
  password: string,
): Promise<void> => {
  await callPasswordResetFunction({ action: 'reset', resetToken, code, password });
};

async function callPasswordResetFunction(
  body: Record<string, string>,
): Promise<Record<string, unknown>> {
  const config = getPublicConfig();
  if (!config) {
    throw new Error('Staff authentication is not configured. Please contact the school office.');
  }

  const response = await fetch(`${config.url.replace(/\/+$/, '')}/functions/v1/staff-password-reset`, {
    method: 'POST',
    headers: {
      apikey: config.anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = result && typeof result === 'object' && 'error' in result
      && typeof result.error === 'string'
      ? result.error
      : 'Unable to complete the password reset. Please try again later.';
    throw new Error(message);
  }

  if (!result || typeof result !== 'object') {
    throw new Error('The OTP service returned an invalid response. Please try again later.');
  }

  return result as Record<string, unknown>;
}
