import type { Metadata } from "next";
import { UnsubscribeContent } from "./unsubscribe-content";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage(props: PageProps<"/unsubscribe">) {
  const searchParams = await props.searchParams;
  const email = typeof searchParams?.email === "string" ? searchParams.email : undefined;

  return <UnsubscribeContent prefillEmail={email} />;
}
