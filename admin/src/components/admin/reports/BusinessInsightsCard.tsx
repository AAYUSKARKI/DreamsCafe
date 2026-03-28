import type { ReactNode } from "react";
import { AlertTriangle, BadgeCheck, Lightbulb } from "lucide-react";

interface Insight {
  tone: "good" | "watch" | "opportunity";
  title: string;
  description: string;
}

interface BusinessInsightsCardProps {
  insights: Insight[];
}

const toneStyles: Record<
  Insight["tone"],
  {
    container: string;
    icon: ReactNode;
  }
> = {
  good: {
    container: "border-emerald-200 bg-emerald-50 text-emerald-900",
    icon: <BadgeCheck size={16} />,
  },
  watch: {
    container: "border-amber-200 bg-amber-50 text-amber-900",
    icon: <AlertTriangle size={16} />,
  },
  opportunity: {
    container: "border-sky-200 bg-sky-50 text-sky-900",
    icon: <Lightbulb size={16} />,
  },
};

export default function BusinessInsightsCard({
  insights,
}: BusinessInsightsCardProps) {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <p className="text-sm font-semibold text-slate-900">
          Business readout
        </p>
        <p className="mt-2 text-sm text-slate-500">
          A short management summary built from the current report window.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {insights.map((insight) => {
          const styles = toneStyles[insight.tone];

          return (
            <div
              key={insight.title}
              className={`rounded-2xl border px-4 py-4 ${styles.container}`}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 rounded-full bg-white/70 p-2">
                  {styles.icon}
                </span>
                <div>
                  <p className="text-sm font-semibold">{insight.title}</p>
                  <p className="mt-1 text-sm leading-6 opacity-90">
                    {insight.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
