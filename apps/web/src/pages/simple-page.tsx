export function SimplePage({ title, body }: { title: string; body: string }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-4 leading-7 text-navy/70">{body}</p>
    </section>
  );
}
