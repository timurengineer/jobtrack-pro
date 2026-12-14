import type { Provider } from '@supabase/supabase-js';
import { APP_URL, supabase } from '@/lib/supabase';
import { toAppError } from '@/lib/errors';
import { ROUTES } from '@/lib/constants';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type LoginInput,
  type RegisterInput,
} from '@/lib/validators';

export const authService = {
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw toAppError(error);
    return data.session;
  },

  async signIn(input: LoginInput) {
    const { email, password } = loginSchema.parse(input);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (/email not confirmed/i.test(error.message)) {
        throw toAppError({ ...error, message: 'Please verify your email address first. Check your inbox.' });
      }
      throw toAppError(error.message === 'Invalid login credentials' ? { ...error, message: 'Incorrect email or password.' } : error);
    }
    return data;
  },

  /** Returns `needsVerification = true` when email confirmation is enabled in Supabase. */
  async signUp(input: RegisterInput) {
    const { email, password, full_name } = registerSchema.parse(input);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name }, emailRedirectTo: `${APP_URL}${ROUTES.authCallback}` },
    });
    if (error) throw toAppError(error);
    // Supabase returns a user with no identities when the email is already registered
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      throw toAppError({ message: 'An account with this email already exists. Try logging in.' });
    }
    return { ...data, needsVerification: !data.session };
  },

  async signInWithOAuth(provider: Extract<Provider, 'google' | 'github'>) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${APP_URL}${ROUTES.authCallback}` },
    });
    if (error) throw toAppError(error);
  },

  async resendVerification(email: string) {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${APP_URL}${ROUTES.authCallback}` },
    });
    if (error) throw toAppError(error);
  },

  async sendPasswordReset(email: string) {
    const parsed = forgotPasswordSchema.parse({ email });
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.email, {
      redirectTo: `${APP_URL}${ROUTES.authCallback}?next=${ROUTES.resetPassword}`,
    });
    if (error) throw toAppError(error);
  },

  async updatePassword(password: string) {
    resetPasswordSchema.parse({ password, confirm_password: password });
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw toAppError(error);
  },

  /** Re-authenticates with the current password before allowing a change. */
  async changePassword(email: string, currentPassword: string, newPassword: string) {
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: currentPassword });
    if (signInError) throw toAppError({ ...signInError, message: 'Current password is incorrect.' });
    await this.updatePassword(newPassword);
  },

  async exchangeCodeForSession(code: string) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw toAppError(error);
    return data.session;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw toAppError(error);
  },

  // ----- MFA (TOTP) -------------------------------------------------------
  async listFactors() {
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) throw toAppError(error);
    return data.totp;
  },

  async enrollTotp() {
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: `JobTrack ${Date.now()}` });
    if (error) throw toAppError(error);
    return data;
  },

  async verifyTotp(factorId: string, code: string) {
    const { data: challenge, error: cErr } = await supabase.auth.mfa.challenge({ factorId });
    if (cErr) throw toAppError(cErr);
    const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
    if (error) throw toAppError(error);
  },

  async unenrollFactor(factorId: string) {
    const { error } = await supabase.auth.mfa.unenroll({ factorId });
    if (error) throw toAppError(error);
  },

  async deleteAccount() {
    const { error } = await supabase.functions.invoke('delete-account', { body: { confirm: 'DELETE' } });
    if (error) throw toAppError(error, 'Could not delete account. Make sure the delete-account Edge Function is deployed.');
    await supabase.auth.signOut();
  },
};
