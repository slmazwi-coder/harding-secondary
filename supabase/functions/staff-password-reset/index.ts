const jsonHeaders = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const encoder = new TextEncoder();

interface ResetRequest {
  action?: unknown;
  resetToken?: unknown;
  code?: unknown;
  password?: unknown;
}

interface Settings {
  supabaseUrl: string;
  serviceRoleKey: string;
  staffUserId: string;
  twilioAccountSid: string;
  twilioAuthToken: string;
  twilioVerifyServiceSid: string;
  principalPhone: string;
  siteOrigin: string;
}

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  origin?: string,
): Response {
  const headers = new Headers(jsonHeaders);
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function getSettings(): Settings | null {
  const settings = {
    supabaseUrl: Deno.env.get('SUPABASE_URL')?.replace(/\/+$/, ''),
    serviceRoleKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    staffUserId: Deno.env.get('STAFF_AUTH_USER_ID'),
    twilioAccountSid: Deno.env.get('TWILIO_ACCOUNT_SID'),
    twilioAuthToken: Deno.env.get('TWILIO_AUTH_TOKEN'),
    twilioVerifyServiceSid: Deno.env.get('TWILIO_VERIFY_SERVICE_SID'),
    principalPhone: Deno.env.get('PRINCIPAL_OTP_PHONE'),
    siteOrigin: Deno.env.get('SITE_ORIGIN'),
  };
  const complete = Object.values(settings).every((value) => typeof value === 'string' && value.length > 0);
  if (!complete || !/^\+[1-9]\d{7,14}$/.test(settings.principalPhone || '')) return null;
  return settings as Settings;
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function serviceHeaders(key: string, extra: Record<string, string> = {}) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function rpc<T>(
  settings: Settings,
  name: string,
  args: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(`${settings.supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: serviceHeaders(settings.serviceRoleKey),
    body: JSON.stringify(args),
  });
  if (!response.ok) throw new Error(`Account store request failed (${response.status}).`);
  return await response.json() as T;
}

async function twilioRequest(
  settings: Settings,
  endpoint: string,
  params: Record<string, string>,
): Promise<Record<string, unknown>> {
  const body = new URLSearchParams(params);
  const response = await fetch(
    `https://verify.twilio.com/v2/Services/${settings.twilioVerifyServiceSid}/${endpoint}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${btoa(`${settings.twilioAccountSid}:${settings.twilioAuthToken}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    },
  );
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`SMS verification request failed (${response.status}).`);
  if (!result || typeof result !== 'object') throw new Error('SMS verification returned an invalid response.');
  return result as Record<string, unknown>;
}

async function createResetSession(
  settings: Settings,
  tokenHash: string,
): Promise<void> {
  const response = await fetch(`${settings.supabaseUrl}/rest/v1/staff_password_reset_sessions`, {
    method: 'POST',
    headers: serviceHeaders(settings.serviceRoleKey, { Prefer: 'return=minimal' }),
    body: JSON.stringify({
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    }),
  });
  if (!response.ok) throw new Error(`Unable to create reset session (${response.status}).`);
}

async function deleteResetSession(
  settings: Settings,
  tokenHash: string,
): Promise<void> {
  const response = await fetch(
    `${settings.supabaseUrl}/rest/v1/staff_password_reset_sessions?token_hash=eq.${tokenHash}`,
    {
      method: 'DELETE',
      headers: serviceHeaders(settings.serviceRoleKey),
    },
  );
  if (!response.ok) throw new Error(`Unable to remove reset session (${response.status}).`);
}

async function updateStaffPassword(
  settings: Settings,
  password: string,
): Promise<void> {
  const response = await fetch(
    `${settings.supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(settings.staffUserId)}`,
    {
      method: 'PATCH',
      headers: serviceHeaders(settings.serviceRoleKey),
      body: JSON.stringify({ password }),
    },
  );
  if (!response.ok) throw new Error(`Staff account update failed (${response.status}).`);
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('origin') || undefined;
  const settings = getSettings();
  const siteOrigin = settings?.siteOrigin;
  if (!settings || !siteOrigin) {
    return jsonResponse(503, { error: 'The staff password service is not configured.' });
  }

  let allowedOrigin: string;
  try {
    allowedOrigin = new URL(siteOrigin).origin;
  } catch {
    return jsonResponse(503, { error: 'The staff password service is not configured.' });
  }

  if (!origin || origin !== allowedOrigin) {
    return jsonResponse(403, { error: 'This request is not allowed.' });
  }
  if (request.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      },
    });
  }
  if (request.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed.' }, origin);
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 4096) return jsonResponse(413, { error: 'Request is too large.' }, origin);

  let requestBody: ResetRequest;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse(400, { error: 'Invalid request.' }, origin);
    }
    requestBody = body as ResetRequest;
  } catch {
    return jsonResponse(400, { error: 'Invalid request.' }, origin);
  }

  try {
    if (requestBody.action === 'send') {
      const reserved = await rpc<boolean>(settings, 'reserve_staff_password_reset', {});
      if (!reserved) {
        return jsonResponse(429, { error: 'Please wait before requesting another code.' }, origin);
      }

      const resetToken = `${crypto.randomUUID()}${crypto.randomUUID()}`;
      const tokenHash = await sha256(resetToken);
      await createResetSession(settings, tokenHash);
      try {
        await twilioRequest(settings, 'Verifications', {
          To: settings.principalPhone,
          Channel: 'sms',
        });
      } catch (error) {
        try {
          await deleteResetSession(settings, tokenHash);
        } catch (cleanupError) {
          console.error('Unable to clean up failed staff reset session.', cleanupError);
        }
        throw error;
      }

      return jsonResponse(200, {
        resetToken,
        maskedPhone: settings.principalPhone.slice(-4),
      }, origin);
    }

    if (requestBody.action !== 'reset'
      || typeof requestBody.resetToken !== 'string'
      || typeof requestBody.code !== 'string'
      || typeof requestBody.password !== 'string'
      || requestBody.resetToken.length < 50
      || requestBody.resetToken.length > 100
      || !/^\d{4,10}$/.test(requestBody.code)
      || requestBody.password.length < 12
      || requestBody.password.length > 128) {
      return jsonResponse(400, { error: 'Enter a valid code and a password of 12 to 128 characters.' }, origin);
    }

    const tokenHash = await sha256(requestBody.resetToken);
    const registered = await rpc<boolean>(
      settings,
      'register_staff_password_reset_attempt',
      { p_token_hash: tokenHash },
    );
    if (!registered) {
      return jsonResponse(400, { error: 'This reset request is invalid, expired, or used.' }, origin);
    }

    const verification = await twilioRequest(settings, 'VerificationCheck', {
      To: settings.principalPhone,
      Code: requestBody.code,
    });
    if (verification.status !== 'approved') {
      return jsonResponse(400, { error: 'The verification code is incorrect or expired.' }, origin);
    }

    const consumed = await rpc<boolean>(
      settings,
      'consume_staff_password_reset',
      { p_token_hash: tokenHash },
    );
    if (!consumed) {
      return jsonResponse(409, { error: 'This reset request is no longer valid. Request a new code.' }, origin);
    }

    await updateStaffPassword(settings, requestBody.password);
    return jsonResponse(200, { ok: true }, origin);
  } catch (error) {
    console.error('Staff password reset request failed.', error);
    return jsonResponse(503, { error: 'The staff password service is temporarily unavailable.' }, origin);
  }
});
