import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal } from 'lucide-react';
import { apiRequest, type CategorySummary, type PaginatedCourses } from '../lib/api';
import { formatDuration, formatMoney } from '../lib/format';
import { Button } from '../components/ui/button';

const levels = [
  { value: '', label: 'Heer kasta' },
  { value: 'BEGINNER', label: 'Bilow' },
  { value: 'INTERMEDIATE', label: 'Dhexe' },
  { value: 'ADVANCED', label: 'Sare' }
];

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const queryString = params.toString();
  const courses = useQuery({
    queryKey: ['courses', queryString],
    queryFn: () => apiRequest<PaginatedCourses>(`/courses?${queryString}`)
  });
  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<CategorySummary[]>('/courses/categories')
  });

  const activeFilters = useMemo(
    () => ({
      category: params.get('category') ?? '',
      level: params.get('level') ?? '',
      price: params.get('price') ?? '',
      sort: params.get('sort') ?? 'newest',
      page: Number(params.get('page') ?? 1)
    }),
    [params]
  );

  function update(next: Record<string, string>) {
    const copy = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value) {
        copy.set(key, value);
      } else {
        copy.delete(key);
      }
    }
    if (!('page' in next)) {
      copy.delete('page');
    }
    setParams(copy);
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase text-royal">Catalog</p>
          <h1 className="mt-2 text-3xl font-bold">Koorsooyin xirfadeed</h1>
          <p className="mt-2 max-w-2xl text-navy/70">Raadi, kala saar, oo dooro koorsada kugu habboon.</p>
        </div>
        <form
          className="flex w-full max-w-xl gap-2"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            update({ q: search });
          }}
        >
          <label className="sr-only" htmlFor="catalog-search">
            Raadi koorso
          </label>
          <input
            id="catalog-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-h-11 flex-1 rounded-md border border-navy/15 px-4"
            placeholder="Raadi title ama mawduuc"
          />
          <Button type="submit" className="gap-2">
            <Search size={18} aria-hidden="true" />
            Raadi
          </Button>
        </form>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit rounded-md border border-navy/10 bg-white p-4">
          <div className="mb-4 flex items-center gap-2 font-bold">
            <SlidersHorizontal size={18} aria-hidden="true" />
            Filters
          </div>
          <FilterSelect label="Category" value={activeFilters.category} onChange={(value) => update({ category: value })}>
            <option value="">Dhammaan</option>
            {categories.data?.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Level" value={activeFilters.level} onChange={(value) => update({ level: value })}>
            {levels.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Price" value={activeFilters.price} onChange={(value) => update({ price: value })}>
            <option value="">Dhammaan</option>
            <option value="free">Bilaash</option>
            <option value="paid">Lacag leh</option>
          </FilterSelect>
          <FilterSelect label="Sort" value={activeFilters.sort} onChange={(value) => update({ sort: value })}>
            <option value="newest">Ugu cusub</option>
            <option value="popular">Ugu arday badan</option>
            <option value="price-low">Qiime hoose</option>
            <option value="price-high">Qiime sare</option>
            <option value="title">Magac</option>
          </FilterSelect>
        </aside>

        <div>
          {courses.isLoading ? <CatalogSkeleton /> : null}
          {courses.isError ? <p className="rounded-md bg-red-50 p-4 text-red-700">{courses.error.message}</p> : null}
          {courses.data?.items.length === 0 ? (
            <div className="rounded-md border border-dashed border-navy/20 bg-white p-8 text-center">
              <h2 className="text-xl font-bold">Wax koorso ah lama helin</h2>
              <p className="mt-2 text-navy/65">Beddel filters-ka ama raadi eray kale.</p>
            </div>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {courses.data?.items.map((course) => (
              <Link key={course.id} to={`/courses/${course.slug}`} className="rounded-md border border-navy/10 bg-white p-4 hover:border-royal">
                <div className="aspect-video rounded-md bg-gradient-to-br from-navy via-royal to-turquoise" />
                <div className="mt-4 flex items-center justify-between gap-3 text-sm text-navy/60">
                  <span>{course.category?.name ?? 'General'}</span>
                  <span>{formatDuration(course.durationMinutes)}</span>
                </div>
                <h2 className="mt-2 text-lg font-bold">{course.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-navy/70">{course.shortDescription}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-bold text-royal">{formatMoney(course.discountPriceMinor ?? course.priceMinor, course.currency)}</span>
                  <span className="text-sm text-navy/60">{course._count.enrollments} arday</span>
                </div>
              </Link>
            ))}
          </div>
          {courses.data && courses.data.pagination.pageCount > 1 ? (
            <div className="mt-8 flex items-center justify-between">
              <Button variant="secondary" disabled={activeFilters.page <= 1} onClick={() => update({ page: String(activeFilters.page - 1) })}>
                Hore
              </Button>
              <span className="text-sm text-navy/65">
                Bogga {courses.data.pagination.page} / {courses.data.pagination.pageCount}
              </span>
              <Button
                variant="secondary"
                disabled={activeFilters.page >= courses.data.pagination.pageCount}
                onClick={() => update({ page: String(activeFilters.page + 1) })}
              >
                Xiga
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <label className="mb-4 block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <select className="w-full rounded-md border border-navy/15 bg-white px-3 py-2" value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Koorsooyinka waa la rarayaa">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-md border border-navy/10 bg-white p-4">
          <div className="aspect-video animate-pulse rounded-md bg-navy/10" />
          <div className="mt-4 h-4 w-24 animate-pulse rounded bg-navy/10" />
          <div className="mt-3 h-5 w-4/5 animate-pulse rounded bg-navy/10" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-navy/10" />
        </div>
      ))}
    </div>
  );
}
