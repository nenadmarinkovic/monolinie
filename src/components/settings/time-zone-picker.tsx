"use client";

import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { useLang, useText } from "@/components/lang-provider";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DATE_LOCALE, type Lang } from "@/lib/i18n";
import { SETTINGS } from "@/text/settings";

type Zone = { id: string; city: string; region: string; offset: number; gmt: string; search: string };
type Group = { gmt: string; offset: number; time: string; zones: Zone[] };

const MINUTE = 60_000;
let minute = Math.floor(Date.now() / MINUTE);

function subscribe(update: () => void) {
  const timer = setInterval(() => {
    const next = Math.floor(Date.now() / MINUTE);
    if (next !== minute) {
      minute = next;
      update();
    }
  }, 5_000);
  return () => clearInterval(timer);
}

function useNow() {
  const value = useSyncExternalStore(subscribe, () => minute, () => null);
  return value === null ? null : new Date(value * MINUTE);
}

function useDeviceZone() {
  return useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => null,
  );
}

function fold(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function describe(id: string, now: Date): Zone {
  const parts = id.split("/").map((part) => part.replaceAll("_", " "));
  const city = parts.at(-1) ?? id;
  const region = parts.slice(0, -1).join(" · ");
  const name =
    new Intl.DateTimeFormat("en-US", { timeZone: id, timeZoneName: "longOffset" }).formatToParts(now).find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  const match = name.match(/GMT([+-])(\d{2}):(\d{2})/);
  const offset = match ? (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3])) : 0;
  const hours = Math.floor(Math.abs(offset) / 60);
  const minutes = Math.abs(offset) % 60;
  const gmt = offset === 0 ? "GMT" : `GMT${offset < 0 ? "−" : "+"}${hours}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
  const plain = gmt.replace("−", "-");
  return { id, city, region, offset, gmt, search: fold(`${city} ${region} ${plain} ${plain.replace("GMT", "UTC")}`) };
}

function clock(id: string, now: Date, lang: Lang) {
  return new Intl.DateTimeFormat(DATE_LOCALE[lang], { timeZone: id, hour: "2-digit", minute: "2-digit" }).format(now);
}

function grouped(now: Date, lang: Lang) {
  const ids = Intl.supportedValuesOf("timeZone");
  const zones = (ids.includes("UTC") ? ids : [...ids, "UTC"]).map((id) => describe(id, now));
  const groups = new Map<number, Group>();
  for (const zone of zones.sort((a, b) => a.offset - b.offset || a.city.localeCompare(b.city))) {
    const group = groups.get(zone.offset) ?? { gmt: zone.gmt, offset: zone.offset, time: clock(zone.id, now, lang), zones: [] };
    group.zones.push(zone);
    groups.set(zone.offset, group);
  }
  return [...groups.values()];
}

export function TimeZonePicker({ id, value, onChange }: { id: string; value: string | null; onChange: (zone: string) => void }) {
  const lang = useLang();
  const t = useText(SETTINGS).preferences;
  const list = useId();
  const [open, setOpen] = useState(false);
  const now = useNow();
  const device = useDeviceZone();
  const selected = value ?? device;
  const current = selected && now ? { ...describe(selected, now), time: clock(selected, now, lang) } : null;
  const suggestion = device && device !== selected && now ? describe(device, now) : null;
  const groups = useMemo(() => (open && now ? grouped(now, lang) : []), [open, now, lang]);

  return (
    <div className="flex flex-col gap-2.5">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-controls={list}
            className="flex h-10 w-full min-w-0 cursor-pointer items-center gap-3 rounded-[10px] border border-border bg-card px-3.5 text-left text-[15px] transition-[border-color,box-shadow] duration-200 ease-out outline-none hover:border-input focus-visible:border-foreground/45 focus-visible:ring-4 focus-visible:ring-foreground/8 data-[state=open]:border-foreground/45 motion-reduce:transition-none"
          >
            <span className="flex min-w-0 flex-1 items-baseline gap-2">
              {current && (
                <>
                  <span className="truncate">{current.city}</span>
                  <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">
                    {current.gmt} · {current.time}
                  </span>
                </>
              )}
            </span>
            <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={1.8} aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" sideOffset={6} className="w-(--radix-popover-trigger-width) min-w-72 gap-0 overflow-hidden rounded-xl p-0">
          <Command
            defaultValue={selected ?? undefined}
            filter={(item, search, keywords) => {
              const words = fold(search).split(/\s+/).filter(Boolean);
              const text = fold([item, ...(keywords ?? [])].join(" "));
              return words.every((word) => text.includes(word)) ? 1 : 0;
            }}
            className="rounded-none! p-0"
          >
            <CommandInput placeholder={t.search} />
            <CommandList
              id={list}
              ref={(element) => {
                if (element && selected) element.querySelector(`[data-value="${CSS.escape(selected)}"]`)?.scrollIntoView({ block: "center" });
              }}
              className="max-h-80 px-1.5 pb-1.5"
            >
              <CommandEmpty className="py-8 text-[15px] text-muted-foreground">{t.noZone}</CommandEmpty>
              {groups.map((group) => (
                <CommandGroup
                  key={group.offset}
                  heading={
                    <span className="flex items-baseline justify-between gap-3 tabular-nums">
                      <span>{group.gmt}</span>
                      <span>{group.time}</span>
                    </span>
                  }
                  className="p-0 pt-1.5 **:[[cmdk-group-heading]]:sticky **:[[cmdk-group-heading]]:top-0 **:[[cmdk-group-heading]]:z-10 **:[[cmdk-group-heading]]:bg-popover **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:pt-2 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-[13px]"
                >
                  {group.zones.map((zone) => (
                    <CommandItem
                      key={zone.id}
                      value={zone.id}
                      keywords={[zone.search]}
                      data-checked={zone.id === selected}
                      onSelect={() => {
                        onChange(zone.id);
                        setOpen(false);
                      }}
                      className="h-9 cursor-pointer gap-2 rounded-lg px-2.5 py-0 text-[15px]"
                    >
                      <span className="truncate">{zone.city}</span>
                      {zone.region && <span className="truncate text-[14px] text-muted-foreground">{zone.region}</span>}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {suggestion && (
        <button
          type="button"
          onClick={() => onChange(suggestion.id)}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-sm text-[14px] text-muted-foreground transition-[color,scale] duration-200 outline-none active:scale-97 active:duration-75 motion-reduce:active:scale-100 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
        >
          <HugeiconsIcon icon={Location01Icon} strokeWidth={1.8} aria-hidden className="size-4" />
          {t.useDevice}: <span className="text-foreground">{suggestion.city}</span>
        </button>
      )}
    </div>
  );
}
