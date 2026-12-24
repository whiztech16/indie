import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Props = { icon: LucideIcon; title: string; description: string; action: ReactNode };

export function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center">
      <span className="flex h-[68px] w-[68px] items-center justify-center rounded-[18px] bg-panel text-body 2xl:h-[72px] 2xl:w-[72px]">
        <Icon size={32} strokeWidth={1.75} aria-hidden="true" className="2xl:h-9 2xl:w-9" />
      </span>
      <h3 className="mt-5 text-xl font-semibold leading-7 tracking-[-0.5px] text-body 2xl:text-2xl 2xl:leading-8">
        {title}
      </h3>
      <p className="mt-1.5 max-w-[390px] text-sm font-normal leading-6 text-subtle 2xl:text-base 2xl:leading-[26px]">
        {description}
      </p>
      <div className="mt-5">{action}</div>
    </div>
  );
}
