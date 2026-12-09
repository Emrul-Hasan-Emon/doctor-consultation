"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Plus, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { useToast } from "@/shared/ui/toast";
import { errorMessage } from "@/shared/lib/api";
import { useRxPortal } from "./portal";
import type {
  Item,
  ItemKind,
  SavedItem,
} from "@/shared/prescription/editor-types";

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/** One kind of text line: complaints, diagnoses, tests or advice. */
export function ItemSection({
  kind,
  title,
  placeholder,
  items,
  onChange,
}: {
  kind: ItemKind;
  title: string;
  placeholder: string;
  /** All lines of the draft; this section edits only its own kind. */
  items: Item[];
  onChange: (items: Item[]) => void;
}) {
  const toast = useToast();
  const { api, diagnosis, scope } = useRxPortal();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const mine = items.filter((i) => i.kind === kind);

  const saved = useQuery({
    queryKey: ["saved-items", kind, scope],
    queryFn: () =>
      api<SavedItem[]>(`${diagnosis}/saved`, { query: { kind, ...scope } }),
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["saved-items", kind, scope] });
  const keep = useMutation({
    mutationFn: (value: string) =>
      api(`${diagnosis}/saved`, {
        method: "POST",
        query: scope,
        body: { kind, text: value },
      }),
    onSuccess: async () => {
      await refresh();
      toast.success("Saved to your list");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const forget = useMutation({
    mutationFn: (id: number) =>
      api<void>(`${diagnosis}/saved/${id}`, {
        method: "DELETE",
        query: scope,
      }),
    onSuccess: refresh,
    onError: (e) => toast.error(errorMessage(e)),
  });

  const add = (value: string) => {
    const line = value.trim();
    if (!line) return;
    if (!mine.some((i) => same(i.text, line))) {
      onChange([...items, { kind, text: line }]);
    }
    setText("");
  };
  const unused = (saved.data ?? []).filter(
    (s) => !mine.some((i) => same(i.text, s.text)),
  );

  return (
    <Card>
      <CardHeader title={title} />
      <CardBody className="space-y-3">
        <div className="flex gap-2">
          <Input
            aria-label={title}
            placeholder={placeholder}
            value={text}
            maxLength={500}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(text);
              }
            }}
          />
          <Button
            variant="secondary"
            disabled={!text.trim()}
            onClick={() => add(text)}
          >
            <Plus className="size-4" aria-hidden />
            Add
          </Button>
        </div>

        {mine.length > 0 && (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
            {mine.map((item) => (
              <li
                key={item.text}
                className="flex items-center gap-2 px-3 py-2 text-sm"
              >
                <span className="min-w-0 flex-1 break-words">{item.text}</span>
                {!saved.data?.some((s) => same(s.text, item.text)) && (
                  <button
                    type="button"
                    onClick={() => keep.mutate(item.text)}
                    aria-label={`Save "${item.text}" to my list`}
                    title="Save to my list"
                    className="cursor-pointer rounded p-1 text-zinc-400 hover:text-teal-700"
                  >
                    <Bookmark className="size-4" aria-hidden />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onChange(items.filter((i) => i !== item))}
                  aria-label={`Remove "${item.text}"`}
                  className="cursor-pointer rounded p-1 text-zinc-400 hover:text-red-600"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}

        {unused.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-zinc-400">My list</span>
            {unused.map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center rounded-full border border-zinc-200 text-xs"
              >
                <button
                  type="button"
                  onClick={() => add(s.text)}
                  className="cursor-pointer rounded-l-full py-1 pl-3 pr-1.5 font-medium text-zinc-700 hover:text-teal-700"
                >
                  {s.text}
                </button>
                <button
                  type="button"
                  onClick={() => forget.mutate(s.id)}
                  aria-label={`Remove "${s.text}" from my list`}
                  className="cursor-pointer rounded-r-full py-1 pr-2 text-zinc-300 hover:text-red-600"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </span>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
