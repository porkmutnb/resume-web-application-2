import React from "react";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800 ${className}`}
      {...props}
    />
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-6 py-8">
      <Skeleton className="h-10 w-48" />
      <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start">
        <Skeleton className="h-32 w-32 rounded-full shrink-0" />
        <div className="flex-1 space-y-4 w-full">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}

export function TimelineSkeleton() {
  return (
    <div className="space-y-8 py-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="relative pl-8 border-l border-zinc-200 dark:border-zinc-800">
          <div className="absolute -left-[6px] top-1.5 h-3 w-3 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div className="space-y-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkillsSkeleton() {
  return (
    <div className="space-y-6 py-4">
      <div>
        <Skeleton className="h-5 w-24 mb-4" />
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full" />
          ))}
        </div>
      </div>
      <div className="mt-6">
        <Skeleton className="h-5 w-28 mb-4" />
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 py-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border border-zinc-200/60 rounded-xl p-4 dark:border-zinc-800/60 space-y-4">
          <Skeleton className="aspect-video w-full rounded-lg" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}
