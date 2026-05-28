export function SkeletonBox({ className = '' }) {
  return (
    <div className={`shimmer-bg rounded-lg ${className}`} />
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBox
          key={i}
          className={`h-3.5 ${i === lines - 1 ? 'w-3/4' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`card p-5 flex flex-col gap-3 ${className}`}>
      <div className="flex items-center gap-3">
        <SkeletonBox className="w-10 h-10 rounded-xl flex-shrink-0" />
        <div className="flex flex-col gap-2 flex-1">
          <SkeletonBox className="h-3.5 w-2/3" />
          <SkeletonBox className="h-3 w-1/2" />
        </div>
      </div>
      <SkeletonText lines={3} />
    </div>
  );
}

export function SkeletonResumeLine({ className = '' }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <SkeletonBox className="h-4 w-full" />
      <SkeletonBox className="h-3.5 w-5/6" />
      <SkeletonBox className="h-3.5 w-4/6" />
    </div>
  );
}
