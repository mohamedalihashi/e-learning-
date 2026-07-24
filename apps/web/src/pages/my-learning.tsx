import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, PlayCircle } from 'lucide-react';
import { apiRequest, hasAccessToken, type EnrollmentSummary } from '../lib/api';
import { formatMoney } from '../lib/format';
import { Button } from '../components/ui/button';

export function MyLearningPage() {
  const isLoggedIn = hasAccessToken();
  const enrollments = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: () => apiRequest<EnrollmentSummary[]>('/enrollments/me'),
    enabled: isLoggedIn
  });

  if (!isLoggedIn) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold">Waxbarashadayda</h1>
        <p className="mt-3 text-navy/70">Fadlan gal si aad u aragto koorsooyinka aad ku qoran tahay.</p>
        <Link to="/login?next=%2Fmy-learning" className="mt-6 inline-block">
          <Button>Gal akoonkaaga</Button>
        </Link>
      </section>
    );
  }

  if (enrollments.isLoading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-10 w-56 animate-pulse rounded bg-navy/10" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="h-40 animate-pulse rounded-md bg-navy/10" />
          <div className="h-40 animate-pulse rounded-md bg-navy/10" />
        </div>
      </section>
    );
  }

  if (enrollments.isError) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-md bg-red-50 p-6 text-red-700">{enrollments.error.message}</div>
      </section>
    );
  }

  const items = enrollments.data ?? [];

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Waxbarashadayda</h1>
          <p className="mt-2 text-navy/70">Koorsooyinka aad iibsatay ama bilaa lacag ugu qormatay.</p>
        </div>
        <Link to="/courses" className="hidden sm:inline-flex">
          <Button variant="secondary">Raadi koorsooyin</Button>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-md border border-dashed border-navy/20 bg-white p-10 text-center">
          <BookOpen className="mx-auto text-navy/40" size={36} aria-hidden="true" />
          <p className="mt-4 font-semibold">Weli koorso kuma qoran.</p>
          <p className="mt-2 text-sm text-navy/60">Ka bilow catalog-ga oo isku day sandbox checkout.</p>
          <Link to="/courses" className="mt-6 inline-block">
            <Button>Fur koorsooyinka</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {items.map((enrollment) => (
            <article key={enrollment.id} className="rounded-md border border-navy/10 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-turquoise">{enrollment.status}</p>
              <h2 className="mt-2 text-xl font-bold">{enrollment.course.title}</h2>
              <p className="mt-2 text-sm text-navy/60">
                Qiimaha: {formatMoney(enrollment.course.discountPriceMinor ?? enrollment.course.priceMinor, enrollment.course.currency)}
              </p>
              <p className="mt-1 text-sm text-navy/60">
                Qorasho: {new Date(enrollment.enrolledAt).toLocaleDateString()}
              </p>
              <Link to={`/courses/${enrollment.course.slug}`} className="mt-5 inline-flex">
                <Button className="gap-2">
                  <PlayCircle size={16} aria-hidden="true" />
                  Fur koorsada
                </Button>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
