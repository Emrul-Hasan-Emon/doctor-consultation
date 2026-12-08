import { getWords } from "@/apps/company/content";
import { localePath, type Lang } from "@/apps/company/content/language";
import { Brand } from "@/apps/company/layout/brand";
import { LinkButton } from "@/apps/company/ui/link-button";

function Message({ lang, heading }: { lang: Lang; heading: "h1" | "h2" }) {
  const { notFound } = getWords(lang);
  const Heading = heading;
  return (
    <div lang={lang}>
      <Heading className="text-3xl font-bold tracking-tight text-zinc-900">
        {notFound.title}
      </Heading>
      <p className="mt-2 text-zinc-600">{notFound.text}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <LinkButton href={localePath(lang, "/")} variant="dark">
          {notFound.home}
        </LinkButton>
        <LinkButton href={localePath(lang, "/contact")} variant="outline">
          {notFound.contact}
        </LinkButton>
      </div>
    </div>
  );
}

/*
 * Answers every unknown address, so it stands alone: the site's header runs in
 * the browser, and Next would send it with every page of every portal.
 */
export function NotFoundView() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-10 p-6">
      <Brand lang="en" light />
      <Message lang="en" heading="h1" />
      <Message lang="bn" heading="h2" />
    </main>
  );
}
