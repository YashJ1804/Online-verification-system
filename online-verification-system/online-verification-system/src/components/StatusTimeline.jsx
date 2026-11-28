import { CheckCircle2, Clock } from "lucide-react";

export default function StatusTimeline({ history = [] }) {
  if (!history || history.length === 0) {
    return (
      <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
        No audit history recorded yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {history.map((entry, idx) => {
        const isLast = idx === history.length - 1;
        return (
          <div key={entry.id || idx} className="relative flex gap-3 pl-2">
            {!isLast && (
              <span className="absolute left-[15px] top-7 h-[calc(100%-8px)] w-0.5 bg-slate-200" />
            )}
            <div
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                entry.status === "Approved"
                  ? "bg-green-100 text-green-700"
                  : entry.status === "Rejected"
                  ? "bg-red-100 text-red-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {entry.status === "Approved" ? (
                <CheckCircle2 size={15} />
              ) : (
                <Clock size={14} />
              )}
            </div>
            <div className="min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">
                  {entry.status}
                </span>
                <span className="text-[11px] text-slate-400">
                  {entry.createdAt
                    ? new Date(entry.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"}
                </span>
              </div>
              {entry.note && (
                <p className="mt-1 text-xs leading-5 text-slate-600">{entry.note}</p>
              )}
              <p className="mt-1 text-[11px] text-slate-400">
                By {entry.actorName || "System"} ({entry.actorRole || "system"})
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

