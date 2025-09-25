import Link from "next/link";

export default function HomePage() {
  return (
    <main>
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Welcome</h2>
        <p className="text-gray-700">Start your HMRC MTD tax return journey.</p>
      </section>
      <Link href="/login" className="btn-primary">Start</Link>
    </main>
  );
}
