import Link from "next/link";
import PublicPage from "@/components/PublicPage";

export default function NotFound() {
  return (
    <PublicPage>
      <div className="prose">
        <h1>Page not found</h1>
        <p>This link may be out of date.</p>
        <Link href="/">Back to the guild</Link>
      </div>
    </PublicPage>
  );
}
