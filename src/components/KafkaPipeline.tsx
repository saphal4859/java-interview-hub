import { ArrowRight } from 'lucide-react';
import type { PipelineDiagram } from '../shared/types';

export function KafkaPipeline({ pipeline }: { pipeline: PipelineDiagram }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-3.5 space-y-2.5">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
        Event Flow · Spring Boot + Kafka
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-center shrink-0">
          {pipeline.source}
        </div>
        <ArrowRight size={15} className="text-[var(--muted)] self-center rotate-90 sm:rotate-0 shrink-0" />
        <div className="px-3 py-2 rounded-lg border border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-semibold text-center shrink-0">
          {pipeline.topic}
        </div>
        <ArrowRight size={15} className="text-[var(--muted)] self-center rotate-90 sm:rotate-0 shrink-0" />
        <div className="flex flex-wrap gap-2 flex-1">
          {(Array.isArray(pipeline.consumers) ? pipeline.consumers : []).map((consumer) => (
            <span
              key={consumer}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium"
            >
              {consumer}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
