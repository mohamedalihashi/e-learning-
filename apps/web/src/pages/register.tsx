import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { registerSchema, type RegisterInput } from '@horseed/shared';
import { apiRequest, saveAccessToken, type AuthUser } from '../lib/api';
import { Button } from '../components/ui/button';

type RegisterResult = {
  user: AuthUser;
  accessToken: string;
  verificationToken?: string;
};

export function RegisterPage() {
  const navigate = useNavigate();
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' }
  });
  const mutation = useMutation({
    mutationFn: (input: RegisterInput) =>
      apiRequest<RegisterResult>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(input)
      })
  });

  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold">Samee akoon cusub</h1>
      <p className="mt-2 text-navy/70">Bilow waxbarasho nidaamsan oo kuu kaydisa horumarkaaga.</p>
      <form
        className="mt-8 space-y-5"
        onSubmit={form.handleSubmit((values) =>
          mutation.mutate(values, {
            onSuccess: (data) => {
              saveAccessToken(data.accessToken);
              navigate('/courses');
            }
          })
        )}
      >
        <Field label="Magaca" error={form.formState.errors.name?.message}>
          <input className="w-full rounded-md border border-navy/15 px-4 py-3" {...form.register('name')} />
        </Field>
        <Field label="Email" error={form.formState.errors.email?.message}>
          <input className="w-full rounded-md border border-navy/15 px-4 py-3" type="email" {...form.register('email')} />
        </Field>
        <Field label="Password" error={form.formState.errors.password?.message}>
          <input className="w-full rounded-md border border-navy/15 px-4 py-3" type="password" {...form.register('password')} />
        </Field>
        {mutation.isError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{mutation.error.message}</p> : null}
        {mutation.isSuccess ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">Akoonka waa la sameeyay.</p> : null}
        <Button type="submit" className="w-full gap-2" disabled={mutation.isPending}>
          <UserPlus size={18} aria-hidden="true" />
          {mutation.isPending ? 'Waa la diiwaangelinayaa...' : 'Diiwaangeli'}
        </Button>
      </form>
    </section>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {error ? <span className="block text-sm text-red-700">{error}</span> : null}
    </label>
  );
}
