export function DashboardSkeleton() {
  const block = "animate-pulse rounded-xl bg-panel motion-reduce:animate-none md:rounded-2xl 2xl:rounded-[20px]";

  return (
    <div className="space-y-6 md:space-y-8 2xl:space-y-9" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-3">
        <div className={`${block} h-10 w-80 max-w-full`} />
        <div className={`${block} h-6 w-64 max-w-full`} />
        <div className="grid gap-3 pt-2 min-[360px]:grid-cols-2 sm:flex">
          <div className={`${block} h-11 sm:w-40 md:h-12 2xl:h-[62px] 2xl:w-[256px]`} />
          <div className={`${block} h-11 sm:w-44 md:h-12 2xl:h-[62px] 2xl:w-[256px]`} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4 2xl:gap-[18px]">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className={`${block} min-h-[140px] md:min-h-[156px] 2xl:min-h-[170px]`} />
        ))}
      </div>
      <div className="grid gap-4 md:gap-5 xl:grid-cols-2 2xl:gap-[26px]">
        <div className={`${block} min-h-[320px] 2xl:min-h-[378px]`} />
        <div className={`${block} min-h-[320px] 2xl:min-h-[378px]`} />
      </div>
    </div>
  );
}
