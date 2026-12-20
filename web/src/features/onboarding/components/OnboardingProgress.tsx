type Props = { step: number; total?: number };

export function OnboardingProgress({ step, total = 4 }: Props) {
  return (
    <div className="mb-8 flex gap-2" role="img" aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
            index < step ? "bg-stone-900" : "bg-gray-200"
          }`}
        />
      ))}
    </div>
  );
}