import { Card, CardContent } from "@/components/ui/card";

export type Detail = { label: string; value?: React.ReactNode; empty?: string };

export function DetailList({ items }: { items: Detail[] }) {
  return (
    <Card size="sm" className="py-2">
      <CardContent className="px-5">
        <dl className="divide-y divide-border text-[15px]">
          {items.map(({ label, value, empty }) => (
            <div key={label} className="flex min-h-13 items-center justify-between gap-x-6 py-2">
              <dt className="shrink-0 whitespace-nowrap text-muted-foreground">{label}</dt>
              <dd className="flex min-w-0 justify-end text-right wrap-break-word">{value ?? <span className="text-muted-foreground">{empty}</span>}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
