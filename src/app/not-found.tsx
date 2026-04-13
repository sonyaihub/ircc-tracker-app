import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { ScenicLayout } from "@/components/scenic-layout";
import Link from "next/link";

export default function NotFound() {
  return (
    <ScenicLayout showBackLink>
      <main className="flex-1 flex items-start justify-center px-4 pt-16 sm:pt-24">
        <div className="w-full max-w-md text-center">
          <MagnifyingGlassIcon
            size={48}
            className="mx-auto text-muted-foreground mb-4"
            aria-hidden
          />
          <h1 className="text-xl font-semibold">Page not found</h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or has been
            moved.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/">Back to tracker</Link>
          </Button>
        </div>
      </main>
    </ScenicLayout>
  );
}
