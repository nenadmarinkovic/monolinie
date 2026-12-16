import { Card, CardContent } from "@/components/ui/card";

export type Detail = { label: string; value?: React.ReactNode; empty?: string };

export function DetailList({ items }: { items: Detail[] }) {
  return (
    <Card size="sm" className="py-2">
      <CardContent className="px-5">
        <dl className="divide-y divide-border text-[15px]">
          {items.map(({ label, value, empty }) => (
            <div key={label} className="grid min-h-12 grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 py-1.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 wrap-break-word">{value ?? <span className="text-muted-foreground">{empty}</span>}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
