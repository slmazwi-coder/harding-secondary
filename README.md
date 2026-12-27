<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/87fc8a44-67ad-420e-b9b3-2b3445bbef16

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Staff portal password security

The staff portal now authenticates with Supabase Auth. The password-reset flow sends a Twilio Verify SMS to the principal's configured number and changes the configured staff Auth user's password only after a valid code. The site's current HostAfrica FTP deployment remains static; the API runs separately as a Supabase Edge Function.

Before enabling staff sign-in:

1. Create a Supabase project and a staff user in **Authentication → Users**. Set a strong initial password, then record that user's UUID and email.
2. Apply `supabase/migrations/20261227000000_staff_password_reset.sql` to the project.
3. Create a Twilio Verify service configured for SMS.
4. Configure these Supabase Edge Function secrets: `SUPABASE_SERVICE_ROLE_KEY`, `STAFF_AUTH_USER_ID`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, `PRINCIPAL_OTP_PHONE`, and `SITE_ORIGIN`. Use the principal's phone in E.164 format (for example, `+27635405901`) and set `SITE_ORIGIN` to the exact public website origin. Do not put service-role or Twilio secrets in frontend variables.
5. Link the Supabase project, deploy the migration and function with the Supabase CLI, and deploy `staff-password-reset` as an Edge Function. The function limits OTP sends to one per minute and ten per day; configure Twilio Verify's own fraud and rate protections as well.
6. Add the public build settings `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_STAFF_LOGIN_EMAIL` to the GitHub Actions repository secrets. The anon key is public; the other backend credentials are not.

The staff portal fails closed until those settings and the Auth account exist. The old browser-embedded shared staff password has been removed. Student password accounts are not enabled yet: the student roster database and a trusted enrollment/recovery process must be in place before the student portal can validate or change student passwords.

This update replaces staff sign-in and adds OTP password reset; it does not migrate the site's existing `localStorage`-backed admin content into Supabase. That content is still browser-local and must be moved behind server-side authorization before treating it as shared, protected staff data.
