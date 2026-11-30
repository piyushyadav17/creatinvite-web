export default function DraftLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mt-section-sm grid gap-section-sm lg:grid-cols-2"
    >
      <span className="sr-only">Loading your invitation…</span>
      <div className="flex flex-col gap-gutter-lg" aria-hidden="true">
        <div className="h-12 animate-pulse rounded-lg bg-light-surface-container-low" />
        <div className="h-12 animate-pulse rounded-lg bg-light-surface-container-low" />
        <div className="h-24 animate-pulse rounded-lg bg-light-surface-container-low" />
        <div className="h-12 animate-pulse rounded-lg bg-light-surface-container-low" />
      </div>
      <div
        className="mx-auto aspect-[4/5] w-full max-w-md animate-pulse rounded-xl bg-light-surface-container-low"
        aria-hidden="true"
      />
    </div>
  );
}
