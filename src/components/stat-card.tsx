import { Panel } from "@/components/page";

export function StatCard({
  label,
  value,
  unit,
  hint,
}: {
  label: string;
  value: string | number;
  unit?: string;
  hint?: React.ReactNode;
}) {
  return (
    <Panel>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="tnum mt-2 text-[28px] leading-none font-light tracking-tight md:text-[32px]">
        {value}
        {unit && <span className="ml-1.5 text-sm font-normal tracking-normal text-muted-foreground">{unit}</span>}
      </div>
      {hint && <div className="mt-2 text-xs text-muted-foreground">{hint}</div>}
    </Panel>
  );
}
