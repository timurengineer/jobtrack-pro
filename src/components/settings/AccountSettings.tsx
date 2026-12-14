import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Download, KeyRound, ShieldCheck, Smartphone, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { authService } from '@/services/auth.service';
import { profileService } from '@/services/profile.service';
import { exportJSON } from '@/lib/export';
import { errorMessage } from '@/lib/errors';
import { passwordSchema } from '@/lib/validators';
import { todayISO } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

const changePasswordSchema = z
  .object({ current: z.string().min(1, 'Enter your current password'), password: passwordSchema, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'Passwords do not match' })
  .refine((d) => d.password !== d.current, { path: ['password'], message: 'New password must be different' });
type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

function ChangePassword({ email, hasPassword }: { email: string; hasPassword: boolean }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current: '', password: '', confirm: '' },
  });

  const onSubmit = async (v: ChangePasswordInput) => {
    try {
      await authService.changePassword(email, v.current, v.password);
      toast.success('Password changed');
      reset();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><KeyRound className="h-4 w-4" aria-hidden /> Change password</CardTitle>
        {!hasPassword && (
          <CardDescription>
            You signed in with Google or GitHub. To add a password, use “Forgot password” on the login page.
          </CardDescription>
        )}
      </CardHeader>
      {hasPassword && (
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-3">
            <FormField id="cp-current" label="Current password" error={errors.current?.message}>
              <PasswordInput autoComplete="current-password" {...register('current')} />
            </FormField>
            <FormField id="cp-new" label="New password" error={errors.password?.message}>
              <PasswordInput autoComplete="new-password" {...register('password')} />
            </FormField>
            <FormField id="cp-confirm" label="Confirm new password" error={errors.confirm?.message}>
              <PasswordInput autoComplete="new-password" {...register('confirm')} />
            </FormField>
            <div className="sm:col-span-3 sm:text-right">
              <Button type="submit" loading={isSubmitting}>Update password</Button>
            </div>
          </form>
        </CardContent>
      )}
    </Card>
  );
}

/** Supabase MFA (TOTP). Requires MFA to be enabled in Supabase Auth settings. */
function TwoFactor() {
  const qc = useQueryClient();
  const factors = useQuery({ queryKey: ['mfa-factors'], queryFn: () => authService.listFactors(), retry: false });
  const [enrollment, setEnrollment] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState('');

  const enroll = useMutation({
    mutationFn: () => authService.enrollTotp(),
    onSuccess: (d) => setEnrollment({ id: d.id, qr: d.totp.qr_code, secret: d.totp.secret }),
    onError: (err) => toast.error(errorMessage(err)),
  });
  const verify = useMutation({
    mutationFn: () => authService.verifyTotp(enrollment!.id, code),
    onSuccess: () => {
      toast.success('Two-factor authentication enabled');
      setEnrollment(null);
      setCode('');
      qc.invalidateQueries({ queryKey: ['mfa-factors'] });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const unenroll = useMutation({
    mutationFn: (id: string) => authService.unenrollFactor(id),
    onSuccess: () => {
      toast.success('Two-factor authentication disabled');
      qc.invalidateQueries({ queryKey: ['mfa-factors'] });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const verified = (factors.data ?? []).filter((f) => f.status === 'verified');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" aria-hidden /> Two-factor authentication</CardTitle>
        <CardDescription>Protect your account with an authenticator app (TOTP).</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {factors.error ? (
          <p className="text-sm text-muted-foreground">MFA is not available. Enable it in Supabase → Authentication → Multi-Factor.</p>
        ) : verified.length ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
            <span className="flex items-center gap-2 text-sm"><Smartphone className="h-4 w-4" aria-hidden /> Authenticator app <Badge className="bg-success text-success-foreground">Enabled</Badge></span>
            <Button variant="outline" size="sm" loading={unenroll.isPending} onClick={() => unenroll.mutate(verified[0].id)}>Disable</Button>
          </div>
        ) : enrollment ? (
          <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
            <img src={enrollment.qr} alt="QR code for your authenticator app" className="h-44 w-44 rounded-lg border bg-white p-2" />
            <div className="space-y-3">
              <p className="text-sm">Scan the QR code with Google Authenticator, 1Password or Authy, then enter the 6-digit code.</p>
              <p className="break-all rounded bg-muted px-2 py-1 font-mono text-xs">{enrollment.secret}</p>
              <div className="flex gap-2">
                <Input inputMode="numeric" maxLength={6} placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} aria-label="Verification code" className="max-w-[140px]" />
                <Button onClick={() => verify.mutate()} disabled={code.length !== 6} loading={verify.isPending}>Verify</Button>
                <Button variant="ghost" onClick={() => { if (enrollment) authService.unenrollFactor(enrollment.id).catch(() => undefined); setEnrollment(null); }}>Cancel</Button>
              </div>
            </div>
          </div>
        ) : (
          <Button variant="outline" onClick={() => enroll.mutate()} loading={enroll.isPending || factors.isLoading}>Set up authenticator app</Button>
        )}
      </CardContent>
    </Card>
  );
}

function ExportData() {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const data = await profileService.exportAllData();
      exportJSON(data, `jobtrack-export-${todayISO()}.json`);
      toast.success('Your data was exported');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Download className="h-4 w-4" aria-hidden /> Export all data</CardTitle>
        <CardDescription>Download applications, contacts, documents metadata, interviews, reminders, activity logs and notifications as JSON.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" onClick={run} loading={busy}>{!busy && <Download />} Export JSON</Button>
      </CardContent>
    </Card>
  );
}

function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await authService.deleteAccount();
      toast.success('Your account has been deleted');
      window.location.assign('/login');
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="h-4 w-4" aria-hidden /> Danger zone</CardTitle>
        <CardDescription>Permanently delete your account and all associated data. This cannot be undone.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="destructive" onClick={() => setOpen(true)}><Trash2 /> Delete account</Button>
      </CardContent>
      <Dialog open={open} onOpenChange={(o) => { if (!busy) { setOpen(o); setText(''); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Delete your account?</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2">
                <p>This will permanently delete:</p>
                <ul className="list-inside list-disc text-sm">
                  <li>All applications, contacts, interviews and reminders</li>
                  <li>All uploaded documents</li>
                  <li>Your notifications, activity history and profile</li>
                </ul>
                <p className="font-medium text-foreground">Consider exporting your data first.</p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <FormField id="delete-confirm" label='Type "DELETE" to confirm'>
            <Input autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} placeholder="DELETE" />
          </FormField>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>Cancel</Button>
            <Button variant="destructive" disabled={text !== 'DELETE'} loading={busy} onClick={confirm}>Permanently delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export function AccountSettings() {
  const { user } = useAuth();
  const hasPassword = (user?.identities ?? []).some((i) => i.provider === 'email') || user?.app_metadata?.provider === 'email';
  return (
    <div className="space-y-6">
      <ChangePassword email={user?.email ?? ''} hasPassword={hasPassword} />
      <TwoFactor />
      <ExportData />
      <DeleteAccount />
    </div>
  );
}
