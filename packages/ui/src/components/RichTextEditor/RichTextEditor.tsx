import type { PortableTextBlock } from '@portabletext/editor';
import { lazy, Suspense, useEffect, useState } from 'react';

export type RichTextEditorProps = {
  value: PortableTextBlock[];
  onValueChange: (value: PortableTextBlock[]) => void;
  placeholder?: string;
  className?: string;
};

// `@portabletext/editor` generates random keys while its module evaluates, which Cloudflare
// Workers forbid, so the editor is only ever imported in the browser after mount.
const RichTextEditorEditable = lazy(() =>
  import('./RichTextEditorEditable').then((module) => ({
    default: module.RichTextEditorEditable,
  })),
);

const fallbackClasses =
  'min-h-[160px] w-full bg-[var(--surface-field)] border border-[var(--border-default)] rounded-md';

export function RichTextEditor(props: RichTextEditorProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fallback = (
    <div className={props.className ?? ''}>
      <div className={fallbackClasses} aria-busy="true" />
    </div>
  );

  if (!mounted) return fallback;

  return (
    <Suspense fallback={fallback}>
      <RichTextEditorEditable {...props} />
    </Suspense>
  );
}
