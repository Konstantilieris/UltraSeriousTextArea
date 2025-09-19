"use client";
import * as React from "react";
import { Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetOverlay,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingButton } from "@/components/ui/loading-button";
import { useNoteStore } from "@/stores/noteStore";

type Item = { id: string; content: string; updatedAt: string };

export function RecentNotesSheet() {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<Item[] | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<Item | null>(null);
  const { setNoteId, reset, noteId } = useNoteStore();

  React.useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch("/api/notes?limit=5")
      .then(async (r) => (r.ok ? r.json() : []))
      .then((data: Item[]) => setItems(data))
      .finally(() => setLoading(false));
  }, [open]);

  const select = async (id: string) => {
    setLoading(true);
    try {
      const r = await fetch(`/api/notes/${id}`);
      if (!r.ok) return;
      const data = await r.json();
      setNoteId(data.id);
      reset(data.content ?? "");
      // Don't close the sheet - keep it open for browsing
    } finally {
      setLoading(false);
    }
  };

  const onRequestDelete = (item: Item) => {
    setPendingDelete(item);
  };

  const handleDelete = async (item: Item) => {
    setPendingDelete(null);

    // Optimistic removal
    const originalItems = items;
    setItems((prev) => (prev ? prev.filter((i) => i.id !== item.id) : null));

    // If deleting the currently open note, clear the editor
    if (noteId === item.id) {
      setNoteId(null);
      reset("");
    }

    const tId = toast.loading("Deleting…");
    try {
      const res = await fetch(`/api/notes/${item.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");

      toast.success("Deleted", {
        id: tId,
        action: {
          label: "Undo",
          onClick: () => {
            // Restore the item
            setItems(originalItems);
            toast("Restored");
          },
        },
      });
    } catch {
      // Rollback on failure
      setItems(originalItems);
      toast.error("Delete failed. Please try again.", { id: tId });
    }
  };

  const formatDate = (dateStr: string) => {
    // Keep simple for SSR safety - format on client only
    if (typeof window === "undefined") return "";

    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <LoadingButton
            variant="ghost"
            size="icon"
            aria-label="Open recent notes"
            className="
              h-8 w-8 p-0
              rounded-xl
              transition-transform duration-150 ease-out
              hover:scale-105 active:scale-95
              focus-visible:ring-1 focus-visible:ring-border focus-visible:outline-none
              relative
              before:absolute before:inset-0 before:rounded-[inherit]
              before:border before:border-transparent
              before:transition-[transform,border-color] before:duration-150
              hover:before:border-border hover:before:scale-[1.03]
              active:before:scale-[0.98]
            "
          >
            <Clock className="h-4 w-4" />
            <span className="sr-only">Recent</span>
          </LoadingButton>
        </SheetTrigger>

        {/* Transparent overlay (no dim) */}
        <SheetOverlay className="bg-transparent data-[state=open]:animate-in data-[state=closed]:animate-out" />

        <SheetContent
          side="right"
          className="
            w-[420px] sm:w-[480px] p-4
            bg-background border-l border-border
          "
        >
          <SheetHeader className="mb-2">
            <SheetTitle className="text-sm font-medium text-muted-foreground">
              Recent Notes
            </SheetTitle>
          </SheetHeader>

          <ScrollArea className="h-[calc(100vh-6rem)]">
            {loading && (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full bg-muted" />
                <Skeleton className="h-12 w-full bg-muted" />
                <Skeleton className="h-12 w-full bg-muted" />
              </div>
            )}

            {!loading && (!items || items.length === 0) && (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No recent notes yet.
              </p>
            )}

            {!loading && items && items.length > 0 && (
              <AnimatePresence mode="wait">
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {items.map((n, index) => {
                    const title =
                      (n.content ?? "").trim().split("\n")[0] ||
                      "Untitled note";
                    const preview =
                      (n.content ?? "").trim().slice(0, 60) || "—";
                    const timeAgo = formatDate(n.updatedAt);
                    const isActive = noteId === n.id;

                    return (
                      <motion.div
                        key={n.id}
                        initial={{
                          opacity: 0,
                          y: 20,
                          scale: 0.95,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: 1,
                        }}
                        exit={{
                          opacity: 0,
                          y: -10,
                          scale: 0.95,
                        }}
                        transition={{
                          duration: 0.2,
                          delay: index * 0.05,
                          ease: "easeOut",
                        }}
                        className={[
                          "group relative rounded-xl border transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out",
                          "hover:scale-[1.01] active:scale-[0.99] cursor-pointer",
                          // Base (unselected) styling
                          !isActive &&
                            "border-border/40 bg-card hover:border-border hover:shadow-sm hover:bg-accent/30",
                          // Selected styling (blue border + subtle ring + gentle bg tint)
                          isActive &&
                            "border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/50 shadow-md dark:bg-blue-950/20 dark:border-blue-400",
                          // Accent bar for selected card
                          "before:absolute before:inset-y-2 before:left-2 before:w-1 before:rounded-full",
                          isActive
                            ? "before:bg-blue-500"
                            : "before:bg-transparent",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        <button
                          onClick={() => select(n.id)}
                          aria-current={isActive ? "true" : undefined}
                          className="
                            absolute inset-0 z-10
                            focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border focus-visible:ring-offset-1
                            rounded-xl
                          "
                        >
                          <span className="sr-only">
                            {isActive
                              ? "Currently selected note: "
                              : "Open note: "}
                            {title}
                          </span>
                        </button>

                        <div className="flex items-start justify-between gap-3 mb-2 p-3">
                          <h3 className="text-sm font-medium truncate">
                            {title}
                          </h3>
                          <button
                            type="button"
                            aria-label={`Delete ${title}`}
                            className="
                              relative z-20 shrink-0 h-6 w-6 
                              inline-flex items-center justify-center
                              rounded-md text-muted-foreground/60
                              transition-all duration-150
                              hover:text-destructive hover:bg-destructive/10 hover:scale-110 
                              active:scale-95
                              focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border
                              opacity-0 group-hover:opacity-100
                            "
                            onClick={(e) => {
                              e.stopPropagation();
                              onRequestDelete(n);
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="px-3 pb-3">
                          <p className="text-xs text-muted-foreground line-clamp-1 mb-2">
                            {preview}
                          </p>

                          <time className="text-xs text-muted-foreground/70">
                            {timeAgo}
                          </time>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            )}
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(o) => !o && setPendingDelete(null)}
      >
        <AlertDialogContent className="bg-background border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete note?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This action can be undone for a short time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => pendingDelete && handleDelete(pendingDelete)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
