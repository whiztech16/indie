import { DashboardSkeleton } from "../../features/dashboard/components/DashboardSkeleton";

export function AppShellSkeleton() {
  const block = "animate-pulse rounded-[14px] bg-panel motion-reduce:animate-none";

  return (
    <div
      className="font-ui min-h-screen bg-white text-body xl:grid xl:grid-cols-[260px_minmax(0,1fr)] 2xl:grid-cols-[266px_minmax(0,1fr)]"
      aria-busy="true"
      aria-label="Loading application"
    >
      <aside className="hidden border-r border-hairline px-5 pb-8 xl:flex xl:flex-col 2xl:px-6 2xl:pb-12">
        <div className="flex h-20 items-center px-4 2xl:h-[100px] 2xl:px-[18px]">
          <div className={`${block} h-8 w-24`} />
        </div>
        <div className="mt-4 flex flex-col gap-2 2xl:mt-[30px] 2xl:gap-2.5">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className={`${block} h-12 w-full 2xl:h-[52px]`} />
          ))}
        </div>
        <div className={`${block} mt-auto h-12 w-full 2xl:h-[52px]`} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-hairline bg-white px-4 md:h-20 md:px-8 2xl:h-[100px] 2xl:pl-9 2xl:pr-8">
          <div className={`${block} h-8 w-24 md:hidden`} />
          <div className={`${block} hidden h-8 w-36 md:block`} />

          <div className="ml-auto flex items-center gap-3 md:gap-5 2xl:gap-7">
            <div className={`${block} hidden h-11 md:block md:w-64 lg:h-12 lg:w-[360px] xl:w-[400px] 2xl:h-[52px] 2xl:w-[430px]`} />
            <div className="flex items-center gap-3 lg:gap-4 2xl:gap-5">
              <div className={`${block} h-11 w-11 shrink-0 lg:h-12 lg:w-12 2xl:h-[52px] 2xl:w-[52px]`} />
              <div className={`${block} h-10 w-10 shrink-0 rounded-full lg:h-11 lg:w-11`} />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-10 md:pt-7 2xl:pb-12 2xl:pl-9 2xl:pr-8 2xl:pt-8">
          <DashboardSkeleton />
        </main>
      </div>
    </div>
  );
}
