"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export function SortableList({
  ids,
  label,
  onReorder,
  disabled = false,
  children,
}: {
  ids: string[];
  label: (id: string) => string;
  onReorder: (ids: string[]) => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ["Space", "Enter"], cancel: ["Escape"], end: ["Space", "Enter"] },
    }),
  );

  const place = (over: UniqueIdentifier) => `position ${ids.indexOf(String(over)) + 1} of ${ids.length}`;

  function onDragEnd({ active, over }: DragEndEvent) {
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
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable: "Press space to pick up, use the arrow keys to move, press space again to drop or escape to cancel.",
        },
        announcements: {
          onDragStart: ({ active }) => `Picked up ${label(String(active.id))}.`,
          onDragOver: ({ active, over }) => (over ? `${label(String(active.id))} is at ${place(over.id)}.` : undefined),
          onDragEnd: ({ active, over }) => (over ? `${label(String(active.id))} was dropped at ${place(over.id)}.` : undefined),
          onDragCancel: ({ active }) => `Moving ${label(String(active.id))} was cancelled.`,
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy} disabled={disabled}>
        {children}
      </SortableContext>
    </DndContext>
  );
}

export function useSortableItem(id: string) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    position: "relative",
    zIndex: isDragging ? 20 : undefined,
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
