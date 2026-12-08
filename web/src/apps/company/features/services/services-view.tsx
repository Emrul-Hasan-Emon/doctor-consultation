import { ClipboardPen, Headset, UserCog } from "lucide-react";
import { getWords } from "@/apps/company/content";
import { localePath, type Lang } from "@/apps/company/content/language";
import { serviceList } from "@/apps/company/content/service-list";
import { LinkButton } from "@/apps/company/ui/link-button";
import {
  CardGrid,
  CheckList,
  CtaBand,
  FeatureCard,
  PageHero,
  Section,
} from "@/apps/company/ui/sections";

export function ServicesView({ lang }: { lang: Lang }) {
  const { services, frame, nav } = getWords(lang);
  const team = [
    { icon: UserCog, ...services.team.account },
    { icon: ClipboardPen, ...services.team.design },
    { icon: Headset, ...services.team.booking },
  ];
  return (
    <>
      <PageHero
        eyebrow={nav.services}
        title={services.title}
        text={services.text}
      >
        <LinkButton href={localePath(lang, "/contact")}>
          {frame.demo}
        </LinkButton>
        <LinkButton href={localePath(lang, "/for-doctors")} variant="glass">
          {services.pictures}
        </LinkButton>
      </PageHero>
      <Section title={services.systemTitle}>
        <CardGrid>
          {serviceList(lang).map(({ icon, title, text, points }) => (
            <FeatureCard key={title} icon={icon} title={title} text={text}>
              <div className="mt-6 border-t border-zinc-100 pt-5 text-sm">
                <CheckList items={points} />
              </div>
            </FeatureCard>
          ))}
        </CardGrid>
      </Section>
      <Section tone="dark" title={services.teamTitle}>
        <CardGrid>
          {team.map((item) => (
            <FeatureCard key={item.title} {...item} />
          ))}
        </CardGrid>
      </Section>
      <CtaBand lang={lang} />
    </>
  );
}
