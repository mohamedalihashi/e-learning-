import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, Lock, LogIn, PlayCircle, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { paymentMethods } from '@horseed/shared';
import { z } from 'zod';
import {
  apiRequest,
  hasAccessToken,
  type CheckoutResult,
  type CourseDetail,
  type EnrollmentStatusResult
} from '../lib/api';
import { formatDuration, formatMoney } from '../lib/format';
import { Button } from '../components/ui/button';

const checkoutFormSchema = z.object({
  phoneNumber: z.string().max(20).optional(),
  method: z.enum(paymentMethods)
});
type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;

export function CourseDetailPage() {
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const isLoggedIn = hasAccessToken();

  const course = useQuery({
    queryKey: ['course', slug],
    queryFn: () => apiRequest<CourseDetail>(`/courses/${slug}`),
    enabled: Boolean(slug)
  });

  const enrollment = useQuery({
    queryKey: ['enrollment', course.data?.id],
    queryFn: () => apiRequest<EnrollmentStatusResult>(`/enrollments/by-course/${course.data!.id}`),
    enabled: Boolean(isLoggedIn && course.data?.id)
  });

  const form = useForm<CheckoutFormInput>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      phoneNumber: '',
      method: 'SANDBOX'
    }
  });

  const checkout = useMutation({
    mutationFn: (input: CheckoutFormInput & { courseId: string }) =>
      apiRequest<CheckoutResult>('/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({
          ...input,
          idempotencyKey: crypto.randomUUID()
        })
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['enrollment', course.data?.id] });
      await queryClient.invalidateQueries({ queryKey: ['course', slug] });
      await queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
    }
  });

  if (course.isLoading) {
    return <DetailSkeleton />;
  }

  if (course.isError) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-md bg-red-50 p-6 text-red-700">{course.error.message}</div>
      </section>
    );
  }

  if (!course.data) {
    return null;
  }

  const price = course.data.discountPriceMinor ?? course.data.priceMinor;
  const lessonCount = course.data.sections.reduce((total, section) => total + section.lessons.length, 0);
  const isEnrolled = Boolean(enrollment.data?.enrolled);
  const loginNext = `/login?next=${encodeURIComponent(`/courses/${course.data.slug}`)}`;

  return (
    <div>
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
          <div>
            <p className="text-sm font-semibold text-turquoise">{course.data.category?.name ?? 'General'}</p>
            <h1 className="mt-3 text-4xl font-bold">{course.data.title}</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-white/78">{course.data.shortDescription}</p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/72">
              <span>{course.data.level}</span>
              <span>{formatDuration(course.data.durationMinutes)}</span>
              <span>{lessonCount} lessons</span>
              <span>{course.data._count.enrollments} arday</span>
            </div>
          </div>
          <aside className="rounded-md bg-white p-5 text-navy">
            <div className="aspect-video rounded-md bg-gradient-to-br from-royal via-turquoise to-gold" />
            <p className="mt-5 text-3xl font-bold text-royal">{formatMoney(price, course.data.currency)}</p>
            {course.data.discountPriceMinor ? (
              <p className="text-sm text-navy/55 line-through">{formatMoney(course.data.priceMinor, course.data.currency)}</p>
            ) : null}

            {isEnrolled ? (
              <div className="mt-5 space-y-3">
                <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
                  Waad ku qorantahay koorsadan. Learning player-ka wuxuu imanayaa Phase 4.
                </p>
                <Link to="/my-learning">
                  <Button className="w-full gap-2">
                    <PlayCircle size={18} aria-hidden="true" />
                    Tag waxbarashadayda
                  </Button>
                </Link>
              </div>
            ) : !isLoggedIn ? (
              <div className="mt-5 space-y-3">
                <Link to={loginNext}>
                  <Button className="w-full gap-2">
                    <LogIn size={18} aria-hidden="true" />
                    Gal si aad u bilowdo
                  </Button>
                </Link>
                <p className="text-center text-xs text-navy/55">Checkout-ku wuxuu u baahan yahay akoon arday.</p>
              </div>
            ) : (
              <form
                className="mt-5 space-y-3"
                onSubmit={form.handleSubmit((values) =>
                  checkout.mutate({
                    ...values,
                    courseId: course.data.id
                  })
                )}
              >
                {price > 0 ? (
                  <>
                    <label className="block space-y-1 text-sm">
                      <span className="font-semibold">Lambarka telefoonka</span>
                      <input
                        className="w-full rounded-md border border-navy/15 px-3 py-2"
                        placeholder="61xxxxxxx"
                        {...form.register('phoneNumber')}
                      />
                      {form.formState.errors.phoneNumber ? (
                        <span className="block text-xs text-red-700">{form.formState.errors.phoneNumber.message}</span>
                      ) : null}
                    </label>
                    <label className="block space-y-1 text-sm">
                      <span className="font-semibold">Habka lacag-bixinta</span>
                      <select className="w-full rounded-md border border-navy/15 px-3 py-2" {...form.register('method')}>
                        {paymentMethods.map((method) => (
                          <option key={method} value={method}>
                            {method === 'EVC_PLUS' ? 'EVC Plus' : method === 'ZAAD' ? 'Zaad' : 'Sandbox'}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : (
                  <p className="rounded-md bg-mist p-3 text-sm text-navy/70">Koorsadan waa bilaash — riix si aad ugu qormato.</p>
                )}

                {checkout.isError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{checkout.error.message}</p> : null}
                {checkout.isSuccess ? (
                  <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
                    {checkout.data.alreadyEnrolled ? 'Hore ayaad ugu qornayd.' : 'Lacag-bixintu way dhammaatay. Waad ku qorantahay!'}
                  </p>
                ) : null}

                <Button type="submit" className="w-full gap-2" disabled={checkout.isPending || enrollment.isLoading}>
                  <PlayCircle size={18} aria-hidden="true" />
                  {checkout.isPending ? 'Waa la process gareynayaa...' : price > 0 ? 'Bixi oo bilow' : 'Ku qor bilaash'}
                </Button>
                <p className="text-center text-xs text-navy/55">
                  Phase 3 sandbox: lacag dhab ah lama qaado illaa WaafiPay live la xidho.
                </p>
              </form>
            )}
          </aside>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <div className="space-y-10">
          <div>
            <h2 className="text-2xl font-bold">Waxaad baran doontaa</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {course.data.outcomes.map((outcome) => (
                <div key={outcome} className="flex gap-3 rounded-md bg-white p-4">
                  <CheckCircle2 className="shrink-0 text-turquoise" size={20} aria-hidden="true" />
                  <span>{outcome}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold">Faahfaahinta koorsada</h2>
            <p className="mt-4 leading-8 text-navy/75">{course.data.fullDescription}</p>
          </div>

          <div>
            <h2 className="text-2xl font-bold">Curriculum</h2>
            <div className="mt-5 space-y-3">
              {course.data.sections.map((section) => (
                <details key={section.id} className="rounded-md border border-navy/10 bg-white p-4" open>
                  <summary className="cursor-pointer font-bold">{section.title}</summary>
                  <div className="mt-4 space-y-2">
                    {section.lessons.map((lesson) => (
                      <div key={lesson.id} className="flex items-center justify-between gap-3 rounded-md bg-mist px-3 py-2 text-sm">
                        <span className="flex items-center gap-2">
                          {lesson.isFreePreview ? <PlayCircle size={16} className="text-royal" /> : <Lock size={16} className="text-navy/50" />}
                          {lesson.title}
                        </span>
                        <span className="flex items-center gap-1 text-navy/55">
                          <Clock size={14} aria-hidden="true" />
                          {Math.ceil(lesson.durationSeconds / 60)} min
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-md border border-navy/10 bg-white p-5">
          <h2 className="font-bold">Shuruudaha</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy/70">
            {course.data.requirements.map((requirement) => (
              <li key={requirement}>- {requirement}</li>
            ))}
          </ul>
          <div className="mt-6 border-t border-navy/10 pt-5">
            <h2 className="font-bold">Reviews</h2>
            <div className="mt-4 space-y-3">
              {course.data.reviews.length === 0 ? <p className="text-sm text-navy/60">Weli review lama hayo.</p> : null}
              {course.data.reviews.map((review) => (
                <div key={review.id} className="rounded-md bg-mist p-3">
                  <div className="flex items-center gap-1 text-gold">
                    {Array.from({ length: review.rating }).map((_, index) => (
                      <Star key={index} size={14} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-navy/75">{review.body}</p>
                  <p className="mt-2 text-xs font-semibold">{review.user.name}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-8 w-48 animate-pulse rounded bg-navy/10" />
      <div className="mt-4 h-12 w-3/4 animate-pulse rounded bg-navy/10" />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="h-48 animate-pulse rounded-md bg-navy/10" />
        <div className="h-48 animate-pulse rounded-md bg-navy/10" />
      </div>
    </section>
  );
}
