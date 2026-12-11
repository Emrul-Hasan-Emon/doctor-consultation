import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { T } from "@/shared/i18n/translate";

interface Props {
  title: string;
  description?: string;
  actions?: ReactNode;
  back?: { href: string; label: string };
}

export function PageHeader({ title, description, actions, back }: Props) {
  return (
    <div className="mb-7">
      {back && (
        <Link
          href={back.href}
          className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-zinc-500 hover:text-teal-700"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          <T>{back.label}</T>
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold leading-tight tracking-tight text-zinc-900">
            <T>{title}</T>
          </h1>
          {description && (
            <p className="mt-1.5 text-sm text-zinc-500">
              <T>{description}</T>
            </p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
    </div>
  );
}
