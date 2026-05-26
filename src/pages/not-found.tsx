import { motion } from "framer-motion";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-6 max-w-sm"
      >
        <p className="text-7xl font-serif text-foreground/10 select-none">404</p>
        <div className="space-y-2">
          <h1 className="text-2xl font-serif text-foreground/70">this page is quiet.</h1>
          <p className="text-sm text-muted-foreground/50 leading-relaxed">
            The document you're looking for has drifted away.
          </p>
        </div>
        <button
          onClick={() => setLocation("/")}
          className="text-sm text-primary/70 hover:text-primary transition-colors underline underline-offset-4"
        >
          return home.
        </button>
      </motion.div>
    </div>
  );
}
