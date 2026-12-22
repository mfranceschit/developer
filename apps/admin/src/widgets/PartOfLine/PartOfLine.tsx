export function PartOfLine({ parts, emptyText }: { parts: string[] | null; emptyText: string }) {
  return (
    <p className="font-sans text-sm text-[var(--text-muted)]">
      {parts && parts.length > 0 ? `Part of: ${parts.filter(Boolean).join(' · ')}` : emptyText}
    </p>
  );
}
