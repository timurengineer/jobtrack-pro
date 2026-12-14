import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GithubIcon, LinkedinIcon } from '@/components/common/BrandIcons';
import { useUpdateProfile } from '@/hooks/useProfile';
import { profileSchema, type ProfileFormValues, type ProfileInput } from '@/lib/validators';
import { initials } from '@/lib/utils';
import type { ProfileRow } from '@/types';

export function ProfileSettings({ profile, authEmail }: { profile: ProfileRow; authEmail: string }) {
  const update = useUpdateProfile();
  const toValues = (p: ProfileRow): ProfileFormValues => ({
    full_name: p.full_name ?? '',
    email: authEmail || p.email || '',
    phone: p.phone ?? '',
    current_position: p.current_position ?? '',
    linkedin_url: p.linkedin_url ?? '',
    github_url: p.github_url ?? '',
    portfolio_url: p.portfolio_url ?? '',
    avatar_url: p.avatar_url ?? '',
  });
  const { register, control, handleSubmit, reset, formState: { errors, isDirty, isSubmitting } } = useForm<ProfileFormValues, unknown, ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: toValues(profile),
  });

  useEffect(() => reset(toValues(profile)), [profile, authEmail]); // eslint-disable-line react-hooks/exhaustive-deps

  const avatar = useWatch({ control, name: 'avatar_url' }) as string;
  const name = useWatch({ control, name: 'full_name' }) as string;

  const onSubmit = async (values: ProfileInput) => {
    try {
      await update.mutateAsync(values);
    } catch {
      /* toast shown */
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>This information is only visible to you.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              {avatar && <AvatarImage src={avatar} alt="Avatar preview" />}
              <AvatarFallback className="bg-primary/15 text-lg text-primary">{initials(name || authEmail)}</AvatarFallback>
            </Avatar>
            <div className="text-sm text-muted-foreground">Paste an image URL below to set your avatar.</div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="p-name" label="Full name" error={errors.full_name?.message}>
              <Input autoComplete="name" {...register('full_name')} />
            </FormField>
            <FormField id="p-email" label="Email" error={errors.email?.message} hint="Changing it sends a confirmation link to the new address" required>
              <Input type="email" autoComplete="email" {...register('email')} />
            </FormField>
            <FormField id="p-phone" label="Phone" error={errors.phone?.message}>
              <Input type="tel" autoComplete="tel" {...register('phone')} />
            </FormField>
            <FormField id="p-position" label="Current position" error={errors.current_position?.message}>
              <Input placeholder="Frontend Developer" {...register('current_position')} />
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField noClone id="p-linkedin" label="LinkedIn URL" error={errors.linkedin_url?.message}>
              <div className="relative">
                <LinkedinIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="p-linkedin" type="url" className="pl-9" placeholder="https://linkedin.com/in/…" {...register('linkedin_url')} />
              </div>
            </FormField>
            <FormField noClone id="p-github" label="GitHub URL" error={errors.github_url?.message}>
              <div className="relative">
                <GithubIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="p-github" type="url" className="pl-9" placeholder="https://github.com/…" {...register('github_url')} />
              </div>
            </FormField>
            <FormField noClone id="p-portfolio" label="Portfolio URL" error={errors.portfolio_url?.message}>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input id="p-portfolio" type="url" className="pl-9" placeholder="https://…" {...register('portfolio_url')} />
              </div>
            </FormField>
            <FormField id="p-avatar" label="Avatar URL" error={errors.avatar_url?.message}>
              <Input type="url" placeholder="https://…/me.jpg" {...register('avatar_url')} />
            </FormField>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t pt-5">
          <Button type="button" variant="outline" onClick={() => reset(toValues(profile))} disabled={!isDirty || isSubmitting}>Reset</Button>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save profile</Button>
        </CardFooter>
      </Card>
    </form>
  );
}
