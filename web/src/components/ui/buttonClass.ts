const base =
  "inline-flex items-center justify-center gap-3 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed";

const variants = {
  primary:
    "h-11 rounded-2xl bg-black px-6 text-sm text-white hover:bg-[#262626] md:h-12 md:text-base 2xl:h-[62px] 2xl:min-w-[256px] 2xl:gap-[18px] 2xl:rounded-[20px] 2xl:text-lg disabled:opacity-60",
  secondary:
    "h-11 rounded-2xl bg-lemon-soft px-6 text-sm text-body hover:bg-lemon-hover md:h-12 md:text-base 2xl:h-[62px] 2xl:min-w-[256px] 2xl:gap-[18px] 2xl:rounded-[20px] 2xl:text-lg disabled:opacity-90",
  outline:
    "h-12 rounded-full border border-outline bg-white px-7 text-sm text-body hover:bg-panel md:text-base 2xl:h-[56px] 2xl:min-w-[228px] disabled:opacity-75",
} as const;

export function buttonClass(variant: keyof typeof variants): string {
  return `${base} ${variants[variant]}`;
}
