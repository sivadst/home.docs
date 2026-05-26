import { motion, AnimatePresence } from "framer-motion";
import { Trash2 } from "lucide-react";

interface DeleteModalProps {
  open: boolean;
  title?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function DeleteModal({ open, title, onConfirm, onCancel, isLoading }: DeleteModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          onClick={onCancel}
        >
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-sm bg-card border border-border/60 rounded-3xl p-8 shadow-2xl shadow-black/40"
          >
            <div className="flex flex-col items-center text-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-destructive" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-serif text-foreground">let go.</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {title
                    ? <>Delete <span className="text-foreground font-medium">"{title}"</span> permanently?</>
                    : "Delete this document permanently?"}
                </p>
                <p className="text-xs text-muted-foreground/50">This cannot be undone.</p>
              </div>

              <div className="flex gap-3 w-full pt-2">
                <button
                  data-testid="button-cancel-delete"
                  onClick={onCancel}
                  disabled={isLoading}
                  className="flex-1 py-3 rounded-xl border border-border/60 text-sm font-medium text-muted-foreground hover:text-foreground hover:border-border transition-all duration-200"
                >
                  keep it.
                </button>
                <button
                  data-testid="button-confirm-delete"
                  onClick={onConfirm}
                  disabled={isLoading}
                  className="flex-1 py-3 rounded-xl bg-destructive/90 hover:bg-destructive text-destructive-foreground text-sm font-medium transition-all duration-200 disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
                      deleting...
                    </span>
                  ) : (
                    "let go."
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
