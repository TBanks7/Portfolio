import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap pt-12">
      <h1 className="text-title font-medium">This page isn&rsquo;t here</h1>
      <p className="mt-5 text-lead">The address may be mistyped, or the project may have moved.</p>
      <p className="mt-6">
        <Link href="/" className="link">See all projects</Link>
      </p>
    </div>
  );
}
