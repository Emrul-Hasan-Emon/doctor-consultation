import type { ReactNode } from "react";
import { Inbox, TriangleAlert } from "lucide-react";
import { T } from "@/shared/i18n/translate";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <span className="mb-1 flex size-12 items-center justify-center rounded-xl bg-zinc-100 text-zinc-400">
        <Inbox className="size-5" aria-hidden />
      </span>
      <p className="font-semibold text-zinc-800">
        <T>{title}</T>
      </p>
      {description && (
        <p className="max-w-sm text-sm text-zinc-500">
          <T>{description}</T>
        </p>
      )}
      {action}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-2 px-6 py-10 text-center"
    >
      <span className="mb-1 flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <TriangleAlert className="size-5" aria-hidden />
      </span>
      <p className="font-semibold text-red-700">
        <T>Could not load data</T>
      </p>
      <p className="text-sm text-zinc-500">
        <T>{message}</T>
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 text-sm font-medium text-teal-700 underline"
        >
          <T>Try again</T>
        </button>
      )}
    </div>
  );
}
