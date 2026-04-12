import Link from "next/link";

export default function LandingPage() {
  return (
    <section className="grid gap-6 py-14">
      <p className="text-sm font-medium text-brand-700">Private-first family trees</p>
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight">Build your family tree with privacy controls and high-confidence matching.</h1>
      <p className="max-w-2xl text-slate-600">
        FamilyLink helps you structure relatives, visualize relationships, and connect trees only after mutual confirmation.
      </p>
      <div className="flex gap-3">
        <Link href="/signup" className="rounded-md bg-brand-500 px-4 py-2 text-white">Create account</Link>
        <Link href="/login" className="rounded-md border border-slate-300 px-4 py-2">Log in</Link>
      </div>
    </section>
  );
}
