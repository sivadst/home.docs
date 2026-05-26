import { useTheme } from "@/components/theme-provider";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Monitor, Moon, Sun, FileDown } from "lucide-react";

const themes = [
  { value: "light" as const, label: "light.", icon: Sun },
  { value: "dark" as const, label: "dark.", icon: Moon },
  { value: "system" as const, label: "system.", icon: Monitor },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-6 md:px-12 py-10 md:py-16">

        {/* Back */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          onClick={() => setLocation("/")}
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group mb-14"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" strokeWidth={1.5} />
          <span className="text-sm">back</span>
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-16"
        >
          <div>
            <h1 className="text-4xl font-serif mb-1">preferences.</h1>
            <p className="text-sm text-muted-foreground">a quiet place, configured to your taste.</p>
          </div>

          {/* Appearance */}
          <section className="space-y-5">
            <h2 className="text-xs font-semibold text-primary uppercase tracking-[0.12em]">Appearance</h2>
            <div className="grid grid-cols-3 gap-3">
              {themes.map(({ value, label, icon: Icon }, i) => (
                <motion.button
                  key={value}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  onClick={() => setTheme(value)}
                  data-testid={`button-theme-${value}`}
                  className={`
                    p-5 rounded-2xl border flex flex-col items-center gap-3 transition-all duration-250
                    ${theme === value
                      ? "border-primary/60 bg-primary/8 text-primary shadow-[0_0_20px_hsl(var(--primary)/0.08)]"
                      : "border-border/40 hover:border-primary/30 text-muted-foreground hover:text-foreground"
                    }
                  `}
                >
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                  <span className="text-sm font-medium">{label}</span>
                </motion.button>
              ))}
            </div>
          </section>

          {/* Export */}
          <section className="space-y-5">
            <h2 className="text-xs font-semibold text-primary uppercase tracking-[0.12em]">Export</h2>
            <motion.button
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              onClick={() => window.print()}
              data-testid="button-export-pdf"
              className="w-full flex items-center justify-between p-5 rounded-2xl border border-border/40 hover:border-primary/35 transition-all duration-250 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <FileDown className="w-4.5 h-4.5 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">save as PDF.</p>
                  <p className="text-xs text-muted-foreground/60">opens browser print dialog</p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-muted-foreground/30 rotate-180 group-hover:translate-x-1 group-hover:text-primary/60 transition-all duration-200" strokeWidth={1.5} />
            </motion.button>
          </section>

          {/* Footer */}
          <p className="text-xs text-muted-foreground/30 text-center pt-4">
            home.docs — write quietly.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
