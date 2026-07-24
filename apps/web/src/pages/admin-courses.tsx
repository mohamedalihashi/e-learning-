import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { courseInputSchema, type CourseInput } from '@horseed/shared';
import { apiRequest, type CategorySummary, type CourseDetail, type CourseSummary, type PaginatedCourses } from '../lib/api';
import { formatMoney } from '../lib/format';
import { Button } from '../components/ui/button';

const defaultValues: CourseInput = {
  categoryId: null,
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  thumbnailUrl: null,
  previewVideoUrl: null,
  priceMinor: 0,
  discountPriceMinor: null,
  currency: 'USD',
  level: 'BEGINNER',
  language: 'so',
  durationMinutes: 0,
  requirements: [],
  outcomes: [],
  isDraft: true,
  isFeatured: false
};

export function AdminCoursesPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<CourseSummary | null>(null);
  const courses = useQuery({
    queryKey: ['admin-courses'],
    queryFn: () => apiRequest<PaginatedCourses>('/admin/courses?pageSize=24')
  });
  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<CategorySummary[]>('/courses/categories')
  });
  const form = useForm<CourseInput>({
    resolver: zodResolver(courseInputSchema),
    defaultValues
  });

  const saveCourse = useMutation({
    mutationFn: (input: CourseInput) =>
      apiRequest<CourseSummary>(editing ? `/admin/courses/${editing.id}` : '/admin/courses', {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(input)
      }),
    onSuccess: async () => {
      setEditing(null);
      form.reset(defaultValues);
      await queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
    }
  });

  const deleteCourse = useMutation({
    mutationFn: (id: string) => apiRequest<{ message: string }>(`/admin/courses/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-courses'] })
  });

  const courseDetail = useMutation({
    mutationFn: (id: string) => apiRequest<CourseDetail>(`/admin/courses/${id}`),
    onSuccess: (course) => {
      form.reset({
        ...defaultValues,
        categoryId: course.category?.id ?? null,
        title: course.title,
        slug: course.slug,
        shortDescription: course.shortDescription,
        fullDescription: course.fullDescription,
        priceMinor: course.priceMinor,
        discountPriceMinor: course.discountPriceMinor ?? null,
        currency: course.currency,
        level: course.level,
        language: course.language,
        durationMinutes: course.durationMinutes,
        requirements: course.requirements,
        outcomes: course.outcomes,
        isDraft: Boolean(course.isDraft),
        isFeatured: course.isFeatured
      });
    }
  });

  function startEdit(course: CourseSummary) {
    setEditing(course);
    void courseDetail.mutate(course.id);
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase text-royal">Admin</p>
          <h1 className="mt-2 text-3xl font-bold">Course Management</h1>
          <p className="mt-2 text-navy/70">Create, publish, feature, and price courses from one focused screen.</p>
        </div>
        <Button
          variant="secondary"
          className="gap-2"
          onClick={() => {
            setEditing(null);
            form.reset(defaultValues);
          }}
        >
          <Plus size={18} aria-hidden="true" />
          New Course
        </Button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[420px_1fr]">
        <form className="h-fit rounded-md border border-navy/10 bg-white p-5" onSubmit={form.handleSubmit((values) => saveCourse.mutate(values))}>
          <h2 className="text-xl font-bold">{editing ? 'Edit course' : 'Create course'}</h2>
          <div className="mt-5 grid gap-4">
            <Field label="Title" error={form.formState.errors.title?.message}>
              <input className="w-full rounded-md border border-navy/15 px-3 py-2" {...form.register('title')} />
            </Field>
            <Field label="Slug" error={form.formState.errors.slug?.message}>
              <input className="w-full rounded-md border border-navy/15 px-3 py-2" {...form.register('slug')} />
            </Field>
            <Field label="Category" error={form.formState.errors.categoryId?.message}>
              <select className="w-full rounded-md border border-navy/15 px-3 py-2" {...form.register('categoryId')}>
                <option value="">General</option>
                {categories.data?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Short description" error={form.formState.errors.shortDescription?.message}>
              <textarea className="min-h-20 w-full rounded-md border border-navy/15 px-3 py-2" {...form.register('shortDescription')} />
            </Field>
            <Field label="Full description" error={form.formState.errors.fullDescription?.message}>
              <textarea className="min-h-28 w-full rounded-md border border-navy/15 px-3 py-2" {...form.register('fullDescription')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price minor" error={form.formState.errors.priceMinor?.message}>
                <input className="w-full rounded-md border border-navy/15 px-3 py-2" type="number" {...form.register('priceMinor')} />
              </Field>
              <Field label="Duration minutes" error={form.formState.errors.durationMinutes?.message}>
                <input className="w-full rounded-md border border-navy/15 px-3 py-2" type="number" {...form.register('durationMinutes')} />
              </Field>
            </div>
            <Field label="Level" error={form.formState.errors.level?.message}>
              <select className="w-full rounded-md border border-navy/15 px-3 py-2" {...form.register('level')}>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" {...form.register('isDraft')} />
                Draft
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" {...form.register('isFeatured')} />
                Featured
              </label>
            </div>
            {saveCourse.isError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{saveCourse.error.message}</p> : null}
            {saveCourse.isSuccess ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">Course saved.</p> : null}
            <Button type="submit" disabled={saveCourse.isPending}>
              {saveCourse.isPending ? 'Saving...' : 'Save Course'}
            </Button>
          </div>
        </form>

        <div className="rounded-md border border-navy/10 bg-white">
          <div className="border-b border-navy/10 p-4">
            <h2 className="font-bold">Courses</h2>
          </div>
          {courses.isLoading ? <p className="p-4 text-navy/60">Loading courses...</p> : null}
          {courses.isError ? <p className="m-4 rounded-md bg-red-50 p-3 text-red-700">{courses.error.message}</p> : null}
          <div className="divide-y divide-navy/10">
            {courses.data?.items.map((course) => (
              <article key={course.id} className="grid gap-4 p-4 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold">{course.title}</h3>
                    <span className="rounded bg-mist px-2 py-1 text-xs font-semibold">{course.isDraft ? 'Draft' : 'Published'}</span>
                    {course.isFeatured ? <span className="rounded bg-gold/15 px-2 py-1 text-xs font-semibold text-navy">Featured</span> : null}
                  </div>
                  <p className="mt-1 text-sm text-navy/65">{course.shortDescription}</p>
                  <p className="mt-2 text-sm font-semibold text-royal">{formatMoney(course.discountPriceMinor ?? course.priceMinor, course.currency)}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" className="gap-2" onClick={() => startEdit(course)}>
                    <Pencil size={16} aria-hidden="true" />
                    Edit
                  </Button>
                  <Button variant="secondary" className="gap-2 text-red-700" onClick={() => deleteCourse.mutate(course.id)} disabled={deleteCourse.isPending}>
                    <Trash2 size={16} aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-sm text-red-700">{error}</span> : null}
    </label>
  );
}
