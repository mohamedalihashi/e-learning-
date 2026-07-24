import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { LogIn } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { loginSchema, type LoginInput } from '@horseed/shared';
import { apiRequest, saveAccessToken, type AuthUser } from '../lib/api';
import { Button } from '../components/ui/button';

type LoginResult = {
  user: AuthUser;
  accessToken: string;
};

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });
  const mutation = useMutation({
    mutationFn: (input: LoginInput) =>
      apiRequest<LoginResult>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(input)
      })
  });

  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold">Gal akoonkaaga</h1>
      <p className="mt-2 text-navy/70">Ku soo noqo casharradaada iyo progress-kaaga.</p>
      <form
        className="mt-8 space-y-5"
        onSubmit={form.handleSubmit((values) =>
          mutation.mutate(values, {
            onSuccess: (data) => {
              saveAccessToken(data.accessToken);
              const next = searchParams.get('next');
              navigate(next && next.startsWith('/') ? next : '/my-learning');
            }
          })
        )}
      >
        <Field label="Email" error={form.formState.errors.email?.message}>
          <input className="w-full rounded-md border border-navy/15 px-4 py-3" type="email" {...form.register('email')} />
        </Field>
        <Field label="Password" error={form.formState.errors.password?.message}>
          <input className="w-full rounded-md border border-navy/15 px-4 py-3" type="password" {...form.register('password')} />
        </Field>
        {mutation.isError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{mutation.error.message}</p> : null}
        <Button type="submit" className="w-full gap-2" disabled={mutation.isPending}>
          <LogIn size={18} aria-hidden="true" />
          {mutation.isPending ? 'Waa la hubinayaa...' : 'Gal'}
        </Button>
      </form>
      <p className="mt-6 text-sm text-navy/65">
        Akoon ma lihid?{' '}
        <Link className="font-semibold text-royal" to="/register">
          Isdiiwaangeli
        </Link>
      </p>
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
