export function RecipeSkeleton() {
  return (
    <div
      className="mx-auto max-w-6xl px-4 py-6"
      aria-busy="true"
      aria-label="Loading recipe"
    >
      <div className="mb-6 flex flex-col gap-3">
        <div className="h-4 w-32 animate-pulse rounded-pill bg-skeleton" />
        <div className="h-9 w-72 max-w-full animate-pulse rounded-control bg-skeleton" />
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="aspect-video w-full animate-pulse rounded-card bg-skeleton" />
          <div className="mt-4 h-12 w-full animate-pulse rounded-card bg-skeleton" />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="h-16 w-full animate-pulse rounded-card bg-skeleton" />
          <div className="h-28 w-full animate-pulse rounded-card bg-skeleton" />
          <div className="h-28 w-full animate-pulse rounded-card bg-skeleton" />
          <div className="h-28 w-full animate-pulse rounded-card bg-skeleton" />
        </div>
      </div>
    </div>
  )
}
