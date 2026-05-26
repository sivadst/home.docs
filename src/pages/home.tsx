import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, BookOpen, Settings, Trash2 } from "lucide-react";
import {
  useListDocuments,
  useGetDocumentStats,
  useCreateDocument,
  useDeleteDocument,
  getListDocumentsQueryKey,
  getGetDocumentStatsQueryKey,
  getGetRecentDocumentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { DeleteModal } from "@/components/delete-modal";
import { format } from "date-fns";

function DocumentSkeleton() {
  return (
    <div className="rounded-2xl border border-border/30 p-6 space-y-3 overflow-hidden">
      <div className="h-5 w-2/3 rounded-lg skeleton-shimmer" />
      <div className="h-3.5 w-full rounded-lg skeleton-shimmer" />
      <div className="h-3.5 w-4/5 rounded-lg skeleton-shimmer" />
      <div className="flex justify-between pt-2">
        <div className="h-3 w-20 rounded-lg skeleton-shimmer" />
        <div className="h-3 w-16 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null);
  const [exitingId, setExitingId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: stats } = useGetDocumentStats();

  const { data: documents, isLoading } = useListDocuments(
    debouncedSearch ? { search: debouncedSearch } : undefined,
    { query: { enabled: true } }
  );

  const createDoc = useCreateDocument();
  const deleteDoc = useDeleteDocument();

  const handleCreate = () => {
    createDoc.mutate(
      { data: { title: "Untitled", content: "" } },
      {
        onSuccess: (newDoc) => setLocation(`/doc/${newDoc.id}`),
      }
    );
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    setExitingId(deleteTarget.id);
    deleteDoc.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          setDeleteTarget(null);
          setExitingId(null);
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDocumentStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetRecentDocumentsQueryKey() });
        },
        onError: () => setExitingId(null),
      }
    );
  };

  const statLabel = stats
    ? `${stats.totalDocuments} ${stats.totalDocuments === 1 ? "document" : "documents"}. ${stats.totalWords} words.`
    : null;

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 md:px-12 py-8 md:py-14">

        {/* Header */}
        <header className="flex items-center justify-between mb-20">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2.5 text-primary"
          >
            <BookOpen className="w-5 h-5" strokeWidth={1.5} />
            <span className="font-serif text-lg tracking-wide opacity-90">home.docs</span>
          </motion.div>
          <motion.a
            href="/settings"
            onClick={(e) => { e.preventDefault(); setLocation("/settings"); }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="p-2.5 rounded-xl hover:bg-white/5 transition-colors text-muted-foreground hover:text-foreground"
            data-testid="link-settings"
          >
            <Settings className="w-5 h-5" strokeWidth={1.5} />
          </motion.a>
        </header>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-serif mb-4 leading-tight tracking-tight">
            Write quietly.
          </h2>
          <AnimatePresence mode="wait">
            {statLabel ? (
              <motion.p
                key="stats"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-muted-foreground text-base"
              >
                {statLabel}
              </motion.p>
            ) : (
              <div className="h-3 w-36 rounded-full skeleton-shimmer" />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative mb-10 group"
        >
          <div className="relative border border-border/50 rounded-2xl bg-card/60 backdrop-blur-md glow-focus-ring transition-all duration-300">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground/60 pointer-events-none" />
            <input
              type="text"
              placeholder="search documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search"
              className="w-full bg-transparent py-4 pl-12 pr-4 text-base outline-none placeholder:text-muted-foreground/40 transition-all duration-300"
            />
          </div>
        </motion.div>

        {/* Document grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <DocumentSkeleton key={i} />
            ))}
          </div>
        ) : documents && documents.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <AnimatePresence mode="popLayout">
              {documents.map((doc, idx) => (
                <motion.div
                  key={doc.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{
                    opacity: exitingId === doc.id ? 0 : 1,
                    y: 0,
                    scale: exitingId === doc.id ? 0.95 : 1,
                  }}
                  exit={{ opacity: 0, scale: 0.94, y: -8 }}
                  transition={{ duration: 0.4, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }}
                  data-testid={`card-document-${doc.id}`}
                  className="group relative rounded-2xl bg-card border border-border/40 card-hover cursor-pointer overflow-hidden"
                >
                  {/* Gradient accent */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/6 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  {/* Card body — click to open */}
                  <div
                    className="p-6"
                    onClick={() => setLocation(`/doc/${doc.id}`)}
                  >
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <h3 className="text-lg font-medium leading-snug group-hover:text-primary transition-colors duration-200 line-clamp-1 flex-1">
                        {doc.title}
                      </h3>
                      {doc.isPinned && (
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-primary/60 mt-1 shrink-0">
                          pinned
                        </span>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 min-h-[2.6rem] mb-4">
                      {doc.content ? doc.content.substring(0, 120) : (
                        <span className="italic opacity-50">empty page.</span>
                      )}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground/50">
                      <span>{format(new Date(doc.updatedAt), "MMM d, yyyy")}</span>
                      <span>{doc.wordCount} words</span>
                    </div>
                  </div>

                  {/* Delete button — appears on hover */}
                  <motion.button
                    initial={{ opacity: 0 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget({ id: doc.id, title: doc.title });
                    }}
                    data-testid={`button-delete-${doc.id}`}
                    className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-card/80 border border-border/50 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:border-destructive/50 hover:text-destructive text-muted-foreground/60 z-10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="py-24 text-center space-y-4"
          >
            <p className="text-2xl font-serif text-foreground/20">
              quiet thoughts wait here.
            </p>
            <p className="text-sm text-muted-foreground/40">
              {debouncedSearch ? "nothing matched your search." : "begin when you're ready."}
            </p>
          </motion.div>
        )}
      </div>

      {/* FAB */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.4, type: "spring", bounce: 0.35 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={handleCreate}
        disabled={createDoc.isPending}
        data-testid="button-create-document"
        className="fixed bottom-8 right-8 md:bottom-12 md:right-12 group flex items-center gap-0 overflow-hidden h-14 min-w-14 bg-primary text-primary-foreground rounded-full shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:pr-5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] z-40"
      >
        <span className="flex items-center justify-center w-14 h-14 shrink-0">
          <motion.span
            animate={{ rotate: createDoc.isPending ? 90 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <Plus className="w-6 h-6" strokeWidth={2} />
          </motion.span>
        </span>
        <span className="text-sm font-medium whitespace-nowrap max-w-0 group-hover:max-w-[7rem] overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
          start writing.
        </span>
      </motion.button>

      {/* Delete modal */}
      <DeleteModal
        open={!!deleteTarget}
        title={deleteTarget?.title}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        isLoading={deleteDoc.isPending}
      />
    </div>
  );
}
