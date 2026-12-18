import { Fragment } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";

export function ArrowText({ text }: { text: string }) {
  return (
    <>
      {text.split(" → ").map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              <span className="sr-only"> → </span>
              <HugeiconsIcon icon={ArrowRight02Icon} size={14} strokeWidth={1.8} aria-hidden className="mx-1 inline-block align-[-2px] text-muted-foreground" />
            </>
          )}
          {part}
        </Fragment>
      ))}
    </>
  );
}
