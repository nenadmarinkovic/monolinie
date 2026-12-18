"use client";

import { useId, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import {
  closestCenter,
  defaultDropAnimationSideEffects,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DropAnimation,
  type Modifier,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useText } from "@/components/lang-provider";
import { MILESTONES } from "@/text/portal";

const EASE = "cubic-bezier(.2,.8,.2,1)";

const vertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });

const drop: DropAnimation = {
  duration: 280,
  easing: EASE,
  sideEffects: defaultDropAnimationSideEffects({
    className: { dragOverlay: "drag-settle" },
    styles: { active: { opacity: "0" } },
  }),
};

const QUERY = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  return useSyncExternalStore(
    (change) => {
      const media = matchMedia(QUERY);
      media.addEventListener("change", change);
      return () => media.removeEventListener("change", change);
    },
    () => matchMedia(QUERY).matches,
    () => false,
  );
}

export function SortableList({
  ids,
  label,
  onReorder,
  overlay,
  disabled = false,
  children,
}: {
  ids: string[];
  label: (id: string) => string;
  onReorder: (ids: string[]) => void;
  overlay: (id: string) => ReactNode;
  disabled?: boolean;
  children: ReactNode;
}) {
  const [active, setActive] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const t = useText(MILESTONES).sort;
  const id = useId();
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ["Space", "Enter"], cancel: ["Escape"], end: ["Space", "Enter"] },
    }),
  );

  const place = (over: UniqueIdentifier) => t.place(ids.indexOf(String(over)) + 1, ids.length);

  function onDragEnd({ active, over }: DragEndEvent) {
    setActive(null);
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(ids, from, to));
  }

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[vertical]}
      onDragStart={({ active }) => setActive(String(active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActive(null)}
      accessibility={{
        screenReaderInstructions: {
          draggable: t.help,
        },
        announcements: {
          onDragStart: ({ active }) => t.picked(label(String(active.id))),
          onDragOver: ({ active, over }) => (over ? t.at(label(String(active.id)), place(over.id)) : undefined),
          onDragEnd: ({ active, over }) => (over ? t.dropped(label(String(active.id)), place(over.id)) : undefined),
          onDragCancel: ({ active }) => t.cancelled(label(String(active.id))),
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy} disabled={disabled}>
        {children}
      </SortableContext>
      <DragOverlay dropAnimation={reduced ? null : drop}>{active && overlay(active)}</DragOverlay>
    </DndContext>
  );
}

export function useSortableItem(id: string) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
    transition: { duration: 280, easing: EASE },
  });
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };
  return { setNodeRef, setActivatorNodeRef, style, handle: { ...attributes, ...listeners }, dragging: isDragging };
}

export function Grip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      {[8.5, 15.5].map((y) => (
        <g key={y}>
          <circle cx="8.5" cy={y} r="2.1" />
          <circle cx="15.5" cy={y} r="2.1" />
        </g>
      ))}
    </svg>
  );
}
