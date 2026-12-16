export const fieldClass =
  "w-full rounded-xl bg-tile px-4 text-[16px] text-ink shadow-[inset_0_0_0_1px_var(--hair)] outline-none transition-shadow placeholder:text-muted-foreground/70 focus:shadow-[inset_0_0_0_1px_var(--ink)] aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)]";

export const inputClass = `h-12 ${fieldClass}`;

export const textareaClass = `min-h-36 resize-y py-3 leading-normal ${fieldClass}`;

export const buttonClass =
  "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-7 text-[15px] font-medium outline-none transition-[background-color,opacity,scale] duration-200 ease-out select-none focus-visible:ring-3 focus-visible:ring-ink/25 active:scale-99 disabled:cursor-default disabled:opacity-60 motion-reduce:active:scale-100";

export const quietButtonClass = `group/quiet ${buttonClass} bg-ink/6 text-ink hover:bg-ink/10`;

export const labelClass = "text-[14px] text-muted-foreground";
