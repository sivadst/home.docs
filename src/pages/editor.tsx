import { useState, useEffect, useRef, useCallback } from "react";
import { useRoute, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Trash2 } from "lucide-react";
import {
  useGetDocument,
  useUpdateDocument,
  useDeleteDocument,
  getGetDocumentQueryKey,
  getListDocumentsQueryKey,
  getGetDocumentStatsQueryKey,
  getGetRecentDocumentsQueryKey,
} from "@workspace/api-client-react";
import { useDebounce } from "@/hooks/use-debounce";
import { useQueryClient } from "@tanstack/react-query";
import { DeleteModal } from "@/components/delete-modal";

type SaveState = "idle" | "saving" | "saved";

function EditorSkeleton() {
  return (
    <div className="min-h-screen bg-background flex flex-col max-w-3xl mx-auto px-6 md:px-12 py-32 space-y-8 animate-pulse">
      <div className="h-12 w-2/3 rounded-xl skeleton-shimmer" />
      <div className="space-y-3">
        <div className="h-4 w-full rounded-lg skeleton-shimmer" />
        <div className="h-4 w-11/12 rounded-lg skeleton-shimmer" />
        <div className="h-4 w-4/5 rounded-lg skeleton-shimmer" />
        <div className="h-4 w-full rounded-lg skeleton-shimmer" />
        <div className="h-4 w-3/4 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  );
}

export default function Editor() {
  const [, params] = useRoute("/doc/:id");
  const [, setLocation] = useLocation();
  const id = Number(params?.id);
  const queryClient = useQueryClient();

  const { data: document, isLoading } = useGetDocument(id, {
    query: { enabled: !!id, queryKey: getGetDocumentQueryKey(id) },
  });

  const updateDoc = useUpdateDocument();
  const deleteDoc = useDeleteDocument();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [showDelete, setShowDelete] = useState(false);

  const debouncedTitle = useDebounce(title, 800);
  const debouncedContent = useDebounce(content, 800);

  const initializedForId = useRef<number | null>(null);
  const lastSaved = useRef({ title: "", content: "" });
  const mutateFnRef = useRef(updateDoc.mutate);
  mutateFnRef.current = updateDoc.mutate;
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (document && initializedForId.current !== id) {
      initializedForId.current = id;
      setTitle(document.title === "Untitled" ? "" : document.title);
      setContent(document.content || "");
      lastSaved.current = { title: document.title, content: document.content || "" };
    }
  }, [document, id]);

  const saveNote = useCallback(
    (data: { title: string; content: string }) => {
      setSaveState("saving");
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      mutateFnRef.current(
        { id, data: { title: data.title || "Untitled", content: data.content } },
        {
          onSuccess: (updated) => {
            setSaveState("saved");
            savedTimerRef.current = setTimeout(() => setSaveState("idle"), 2200);
            queryClient.setQueryData(getGetDocumentQueryKey(id), (old: unknown) =>
              old && typeof old === "object" ? { ...(old as object), ...updated } : old
            );
          },
          onError: () => setSaveState("idle"),
        }
      );
    },
    [id, queryClient]
  );

  useEffect(() => {
    if (initializedForId.current !== id) return;
    const currentTitle = debouncedTitle || "Untitled";
    if (
      currentTitle !== lastSaved.current.title ||
      debouncedContent !== lastSaved.current.content
    ) {
      saveNote({ title: currentTitle, content: debouncedContent });
      lastSaved.current = { title: currentTitle, content: debouncedContent };
    }
  }, [debouncedTitle, debouncedContent, id, saveNote]);

  const handleDeleteConfirm = () => {
    deleteDoc.mutate(
      { id },
      {
        onSuccess: () => {
          setShowDelete(false);
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDocumentStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetRecentDocumentsQueryKey() });
          setLocation("/");
        },
      }
    );
  };

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).filter((w) => w.length > 0).length
    : 0;

  if (isLoading) return <EditorSkeleton />;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-x-hidden">

      {/* Floating header — appears on hover */}
      <header className="no-print fixed top-0 left-0 right-0 z-20 flex items-center justify-between px-6 md:px-12 py-5 opacity-0 hover:opacity-100 focus-within:opacity-100 transition-opacity duration-400 bg-gradient-to-b from-background via-background/80 to-transparent pointer-events-none">
        <button
          onClick={() => setLocation("/")}
          className="pointer-events-auto flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
          data-testid="button-back-home"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" strokeWidth={1.5} />
          <span className="text-sm font-medium">home</span>
        </button>

        <div className="pointer-events-auto flex items-center gap-4">
          {/* Save indicator */}
          <AnimatePresence mode="wait">
            {saveState === "saving" && (
              <motion.div
                key="saving"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-pulse" />
                <span className="text-xs text-muted-foreground/60">saving...</span>
              </motion.div>
            )}
            {saveState === "saved" && (
              <motion.div
                key="saved"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary/80" />
                <span className="text-xs text-muted-foreground/50">quietly saved.</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Delete */}
          <button
            onClick={() => setShowDelete(true)}
            data-testid="button-open-delete"
            className="p-2 rounded-xl hover:bg-destructive/10 transition-colors text-muted-foreground/50 hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {/* Editor body */}
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 max-w-3xl w-full mx-auto px-6 md:px-12 pt-28 pb-40 flex flex-col"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled"
          data-testid="input-title"
          className="text-4xl md:text-5xl font-serif bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/20 mb-10 w-full caret-primary"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="begin anywhere..."
          data-testid="textarea-content"
          spellCheck={false}
          className="flex-1 w-full bg-transparent border-none outline-none resize-none text-lg md:text-xl leading-[1.85] text-foreground/85 placeholder:text-muted-foreground/25 font-sans min-h-[55vh] caret-primary"
        />
      </motion.main>

      {/* Word count */}
      <div className="no-print fixed bottom-7 right-7 text-[11px] text-muted-foreground/30 font-mono tracking-wide tabular-nums pointer-events-none select-none">
        {wordCount} {wordCount === 1 ? "word" : "words"}
      </div>

      {/* Delete modal */}
      <DeleteModal
        open={showDelete}
        title={document?.title}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDelete(false)}
        isLoading={deleteDoc.isPending}
      />
    </div>
  );
}
