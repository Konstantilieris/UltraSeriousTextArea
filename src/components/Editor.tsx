"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { LoadingButton } from "@/components/ui/loading-button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNoteStore } from "@/stores/noteStore";
import { RecentNotesSheet } from "@/components/RecentNotesSheet";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Editor() {
  const {
    value,
    savedValue,
    setValue,
    undo,
    redo,
    canUndo,
    canRedo,
    noteId,
    setNoteId,
    markSaved,
    saving,
    setSaving,
    reset,
    resetHistory,
  } = useNoteStore();

  // On mount: if we have a noteId from persisted meta, try load content
  React.useEffect(() => {
    (async () => {
      if (!noteId) return;
      const res = await fetch(`/api/notes/${noteId}`);
      if (res.ok) {
        const data = await res.json();
        reset(data.content ?? "");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = async () => {
    if (saving || value === savedValue) return;
    setSaving(true);

    const tId = toast.loading("Saving note…");

    try {
      if (!noteId) {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: value }),
        });
        if (!res.ok) throw new Error("create failed");
        const data = await res.json();
        setNoteId(data.id);
        markSaved();
        resetHistory();
        // Reset editor for fast capture workflow
        reset("");
        setNoteId(null);
        toast.success("Saved!", { id: tId });
      } else {
        const res = await fetch(`/api/notes/${noteId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: value }),
        });
        if (!res.ok) throw new Error("update failed");
        markSaved();
        resetHistory();
        // Reset editor for fast capture workflow
        reset("");
        setNoteId(null);
        toast.success("Saved!", { id: tId });
      }
    } catch (err) {
      console.error(err);
      toast.error("Save failed. Please try again.", { id: tId });
    } finally {
      setSaving(false);
    }
  };

  // Keyboard shortcuts: Ctrl/Cmd+Z (undo), Shift+Cmd+Z / Ctrl+Y (redo)
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (
        (e.key.toLowerCase() === "z" && e.shiftKey) ||
        e.key.toLowerCase() === "y"
      ) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const dirty = value !== savedValue;

  // Add local loading states for undo/redo
  const [undoing, setUndoing] = React.useState(false);
  const [redoing, setRedoing] = React.useState(false);

  const handleUndo = () => {
    setUndoing(true);
    undo();
    toast("Undid last change");
    setTimeout(() => setUndoing(false), 150);
  };

  const handleRedo = () => {
    setRedoing(true);
    redo();
    toast("Redid change");
    setTimeout(() => setRedoing(false), 150);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="mx-auto max-w-2xl p-6"
    >
      <Card className="p-4 border-border bg-card text-card-foreground">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Ultra-Serious Text Box™</h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <RecentNotesSheet />
          </div>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Type, undo, redo, and save to PostgreSQL.
        </p>

        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={12}
          placeholder="Write something… then change your mind."
          aria-label="Note editor"
          className="min-h-[240px] resize-y bg-background text-foreground placeholder:text-muted-foreground"
        />

        <Separator className="my-4 bg-border" />

        <div className="flex items-center gap-2">
          <LoadingButton
            variant="secondary"
            onClick={handleUndo}
            loading={undoing}
            disabled={!canUndo()}
            aria-disabled={!canUndo()}
          >
            Undo
          </LoadingButton>
          <LoadingButton
            variant="secondary"
            onClick={handleRedo}
            loading={redoing}
            disabled={!canRedo()}
            aria-disabled={!canRedo()}
          >
            Redo
          </LoadingButton>
          <LoadingButton
            onClick={onSave}
            loading={saving}
            disabled={!dirty || saving}
            aria-disabled={!dirty || saving}
          >
            {saving ? "Saving…" : "Save"}
          </LoadingButton>
          <span
            role="status"
            aria-live="polite"
            className="ml-2 text-xs text-muted-foreground"
          >
            {dirty ? "Unsaved changes" : "All changes saved"}
          </span>
        </div>
      </Card>
    </motion.div>
  );
}
