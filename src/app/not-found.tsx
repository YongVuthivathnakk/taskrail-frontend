import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

/** 404 for URLs outside the app (team pages have their own, inside the app shell). */
export default function NotFound() {
  return (
    <div className="m-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
      <Logo size="md" />
      <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Page not found</h1>
      <p className="text-muted-foreground">The link may be wrong, or the page has moved.</p>
      <Button asChild>
        <Link href="/">Go to TaskRail</Link>
      </Button>
    </div>
  );
}
