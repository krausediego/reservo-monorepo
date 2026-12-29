import { cn } from "@/lib/utils";

interface FormStepsProps {
  steps: string[];
  current: number;
  onStepChange?: (step: number) => void;
  className?: string;
}

export function FormSteps({
  steps,
  current,
  onStepChange,
  className,
}: FormStepsProps) {
  return (
    <ol className={cn("flex gap-2", className)}>
      {steps.map((label, i) => {
        const step = i + 1;
        return (
          <li key={label} className="flex-1">
            <button
              type="button"
              aria-current={step === current ? "step" : undefined}
              onClick={() => onStepChange?.(step)}
              className={cn(
                "w-full border-t-[3px] pt-2.5 text-left text-sm font-medium",
                step === current && "border-primary text-foreground",
                step < current && "border-primary/40 text-muted-foreground",
                step > current && "border-border text-muted-foreground",
              )}
            >
              {step}. {label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
