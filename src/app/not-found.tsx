import Link from "next/link";

export default function NotFound() {
  return (
    <section className="band">
      <div className="wrap">
        <h1>Page not found</h1>
        <p className="lead">Sorry, we could not find that page.</p>
        <div className="btns">
          <Link href="/" className="btn btn-navy">Go to the home page</Link>
          <Link href="/contact/" className="btn btn-ghost">Contact the clinic</Link>
        </div>
      </div>
    </section>
  );
}
