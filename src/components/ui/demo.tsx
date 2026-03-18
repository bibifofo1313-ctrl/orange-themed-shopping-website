import { DottedSurface } from "@/components/ui/dotted-surface";
import { cn } from "@/lib/utils";

export default function DemoOne() {
  return (
    <DottedSurface className="size-full">
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-1/2 top-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[30px]",
            "bg-[radial-gradient(circle,_rgba(26,26,26,0.08)_0%,_transparent_60%)] dark:bg-[radial-gradient(circle,_rgba(255,255,255,0.12)_0%,_transparent_60%)]",
          )}
        />
        <h1 className="font-mono text-4xl font-semibold">Dotted Surface</h1>
      </div>
    </DottedSurface>
  );
}
