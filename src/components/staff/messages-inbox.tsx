"use client";

import { useMemo, useState, useTransition } from "react";
import { formatInTimeZone } from "date-fns-tz";
import { CheckCheck, Inbox, Mail, MailOpen, Reply, Search } from "lucide-react";
import {
  Button,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  StatusBadge,
  toast,
} from "@/components/ui";
import {
  markMessageReadAction,
  type StaffContactMessageRecord,
} from "@/lib/staff";
import { CAMP_TIMEZONE } from "@/lib/time";
import { cn } from "@/lib/utils";

export interface MessagesInboxProps {
  initialMessages: StaffContactMessageRecord[];
  isPreview: boolean;
}

type InboxFilter = "all" | "unread";

function formatReceivedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return formatInTimeZone(date, CAMP_TIMEZONE, "MMM d, yyyy · h:mm a 'ET'");
}

export function MessagesInbox({
  initialMessages,
  isPreview,
}: MessagesInboxProps) {
  const [messages, setMessages] =
    useState<StaffContactMessageRecord[]>(initialMessages);
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.is_read).length,
    [messages]
  );

  const selectedMessage = useMemo(
    () => messages.find((m) => m.id === selectedId) ?? null,
    [messages, selectedId]
  );

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((msg) => {
      if (filter === "unread" && msg.is_read) return false;
      if (!q) return true;
      return (
        msg.name.toLowerCase().includes(q) ||
        msg.email.toLowerCase().includes(q) ||
        msg.subject.toLowerCase().includes(q) ||
        msg.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, search]);

  const toggleRead = (msg: StaffContactMessageRecord, nextRead: boolean) => {
    const previous = messages;
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, is_read: nextRead } : m))
    );

    startTransition(async () => {
      const res = await markMessageReadAction({
        id: msg.id,
        is_read: nextRead,
      });
      if (!res.ok) {
        setMessages(previous);
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
    });
  };

  const openReader = (msg: StaffContactMessageRecord) => {
    setSelectedId(msg.id);
    if (!msg.is_read) {
      toggleRead(msg, true);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar: Filters + Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-space-800/75 p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={cn(
              "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              filter === "all"
                ? "border-gold-400 bg-gold-shine text-space-950"
                : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
            )}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unread")}
            aria-pressed={filter === "unread"}
            className={cn(
              "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              filter === "unread"
                ? "border-gold-400 bg-gold-shine text-space-950"
                : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
            )}
          >
            Unread ({unreadCount})
          </button>
          {isPreview && (
            <span className="ml-1 text-xs text-ink-300">
              Showing fictional preview inquiries
            </span>
          )}
        </div>

        <div className="relative w-full md:max-w-xs">
          <label htmlFor="inbox-search" className="sr-only">
            Search messages
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cyan-400"
            aria-hidden="true"
          />
          <Input
            id="inbox-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender or subject..."
            className="h-10 pl-10 text-sm"
          />
        </div>
      </div>

      {/* Dense Inbox Table */}
      {filteredMessages.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-space-800/60 px-6 py-12 text-center">
          <Inbox className="size-8 text-cyan-400" aria-hidden="true" />
          <h2 className="type-h3 text-ink-50">
            {filter === "unread" ? "All caught up!" : "No messages found"}
          </h2>
          <p className="max-w-md text-sm text-ink-300">
            {filter === "unread"
              ? "Every parent and family inquiry has been read."
              : "Messages submitted through the public Contact page will arrive right here."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-space-800/75">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-space-900/80 text-xs font-semibold tracking-wider text-ink-300 uppercase">
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Subject &amp; Preview</th>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredMessages.map((msg) => (
                  <tr
                    key={msg.id}
                    className={cn(
                      "transition-colors hover:bg-space-700/45",
                      !msg.is_read && "bg-cyan-400/[0.04]"
                    )}
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      {msg.is_read ? (
                        <StatusBadge variant="neutral">Read</StatusBadge>
                      ) : (
                        <StatusBadge variant="info" dot>
                          Unread
                        </StatusBadge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p
                        className={cn(
                          "truncate text-sm",
                          !msg.is_read
                            ? "font-semibold text-ink-50"
                            : "font-medium text-ink-50/90"
                        )}
                      >
                        {msg.name}
                      </p>
                      <p className="truncate text-xs text-ink-300">
                        {msg.email}
                      </p>
                    </td>
                    <td className="max-w-md px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openReader(msg)}
                        className="group block w-full cursor-pointer text-left focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-cyan-400"
                      >
                        <p
                          className={cn(
                            "truncate text-sm group-hover:text-cyan-400",
                            !msg.is_read
                              ? "font-semibold text-ink-50"
                              : "font-medium text-ink-50/90"
                          )}
                        >
                          {msg.subject}
                        </p>
                        <p className="line-clamp-1 text-xs text-ink-300">
                          {msg.message}
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-ink-300">
                      {formatReceivedAt(msg.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openReader(msg)}
                        >
                          Read
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={isPending}
                          aria-label={
                            msg.is_read
                              ? `Mark "${msg.subject}" unread`
                              : `Mark "${msg.subject}" read`
                          }
                          onClick={() => toggleRead(msg, !msg.is_read)}
                        >
                          {msg.is_read ? (
                            <Mail className="size-4" aria-hidden="true" />
                          ) : (
                            <MailOpen className="size-4" aria-hidden="true" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-Over Message Reader Sheet */}
      <Sheet
        open={Boolean(selectedMessage)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <SheetContent
          side="right"
          className="flex h-full flex-col overflow-hidden"
        >
          {selectedMessage && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  {selectedMessage.is_read ? (
                    <StatusBadge variant="neutral">Read</StatusBadge>
                  ) : (
                    <StatusBadge variant="info" dot>
                      Unread
                    </StatusBadge>
                  )}
                  <span className="text-xs text-ink-300">
                    {formatReceivedAt(selectedMessage.created_at)}
                  </span>
                </div>
                <SheetTitle className="mt-1">
                  {selectedMessage.subject}
                </SheetTitle>
                <SheetDescription>
                  From{" "}
                  <strong className="text-ink-50">
                    {selectedMessage.name}
                  </strong>{" "}
                  ({selectedMessage.email})
                </SheetDescription>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto py-2">
                <div className="rounded-2xl border border-white/10 bg-space-800/75 p-5">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-ink-50">
                    {selectedMessage.message}
                  </p>
                </div>
              </div>

              <SheetFooter>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  leadingIcon={
                    selectedMessage.is_read ? (
                      <Mail className="size-4" aria-hidden="true" />
                    ) : (
                      <CheckCheck className="size-4" aria-hidden="true" />
                    )
                  }
                  onClick={() =>
                    toggleRead(selectedMessage, !selectedMessage.is_read)
                  }
                >
                  {selectedMessage.is_read ? "Mark Unread" : "Mark as Read"}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leadingIcon={<Reply className="size-4" aria-hidden="true" />}
                  asChild
                >
                  <a
                    href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                      `Re: ${selectedMessage.subject}`
                    )}`}
                  >
                    Reply via Email
                  </a>
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
