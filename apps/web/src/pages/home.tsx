import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ArrowRight, BookOpen, ShieldCheck, Users } from 'lucide-react';
import { APP_TAGLINE } from '@horseed/shared';
import { Button } from '../components/ui/button';

const categories = ['Programming', 'Business', 'Design', 'Language'];
const featuredCourses = ['Web Development Foundations', 'Digital Business Basics', 'English for Careers'];

export function HomePage() {
  return (
    <div>
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-20">
          <div className="space-y-8">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-turquoise">Horseed Academy</p>
              <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">Baro xirfado kuu fura fursado cusub.</h1>
              <p className="max-w-2xl text-lg text-white/78">{APP_TAGLINE}</p>
            </div>
            <form className="flex max-w-2xl flex-col gap-3 rounded-md bg-white p-2 sm:flex-row" role="search">
              <label className="sr-only" htmlFor="course-search">
                Raadi koorso
              </label>
              <input
                id="course-search"
                className="min-h-12 flex-1 rounded-md border border-transparent px-4 text-navy"
                placeholder="Raadi koorso, xirfad, ama mawduuc"
              />
              <Button type="submit" className="gap-2">
                Raadi <ArrowRight size={18} aria-hidden="true" />
              </Button>
            </form>
            <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
              <Stat value="1K+" label="Arday" />
              <Stat value="24/7" label="Helitaan" />
              <Stat value="95%" label="Ku qanacsan" />
            </div>
          </div>
          <div className="rounded-lg border border-white/15 bg-white/8 p-6 shadow-2xl">
            <div className="aspect-[4/3] rounded-md bg-gradient-to-br from-royal via-turquoise to-gold p-6">
              <div className="flex h-full flex-col justify-end rounded-md bg-white/92 p-6 text-navy">
                <BookOpen className="mb-4 text-royal" size={38} aria-hidden="true" />
                <p className="text-sm font-semibold text-royal">Continue Learning</p>
                <h2 className="mt-2 text-2xl font-bold">Web Development Foundations</h2>
                <div className="mt-5 h-2 rounded-full bg-mist">
                  <div className="h-2 w-2/3 rounded-full bg-turquoise" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <Info icon={<ShieldCheck />} title="Ammaan iyo kalsooni" body="Akoon, lacag-bixin, iyo casharro si server-side ah loo ilaaliyo." />
          <Info icon={<Users />} title="Taageero toos ah" body="Ardaygu wuxuu si gaar ah ula xiriiri karaa admin-ka koorsada." />
          <Info icon={<BookOpen />} title="Waxbarasho dhammaystiran" body="Video, quiz, resources, progress, iyo certificate." />
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold">Qaybaha caanka ah</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {categories.map((category) => (
                <Link key={category} to="/courses" className="rounded-md border border-navy/10 px-4 py-3 font-semibold hover:border-royal">
                  {category}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold">Koorsooyin lagu taliyay</h2>
            <div className="mt-5 space-y-3">
              {featuredCourses.map((course) => (
                <Link key={course} to="/courses" className="block rounded-md border border-navy/10 p-4 hover:border-royal">
                  <p className="font-semibold">{course}</p>
                  <p className="mt-1 text-sm text-navy/65">Casharro nidaamsan, progress tracking, iyo resources.</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-white/65">{label}</p>
    </div>
  );
}

function Info({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <article className="rounded-md border border-navy/10 bg-white p-5">
      <div className="mb-4 text-turquoise">{icon}</div>
      <h2 className="font-bold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-navy/70">{body}</p>
    </article>
  );
}
