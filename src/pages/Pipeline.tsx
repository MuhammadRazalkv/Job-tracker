import {
  DndContext,
  type DragEndEvent,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import { CSSProperties } from "react";
import { Badge, Card } from "../components/ui";
import { repo } from "../repositories";
import { useAppStore } from "../store/useAppStore";
import {
  STATUSES,
  type ApplicationStatus,
  type JobApplication,
} from "../types";
function Item({ a }: { a: JobApplication }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: a.id,
  });
  const style: CSSProperties = transform
    ? { transform: `translate3d(${transform.x}px,${transform.y}px,0)` }
    : {};
  return (
    <Card className="cursor-grab p-3 active:cursor-grabbing">
      <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
        <div className="font-semibold">{a.company}</div>
        <p className="mt-1 text-sm text-slate-500">{a.jobTitle}</p>
        <div className="mt-3">
          <Badge>{a.priority}</Badge>
        </div>
      </div>
    </Card>
  );
}
function Column({
  status,
  apps,
}: {
  status: ApplicationStatus;
  apps: JobApplication[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      className={`w-72 shrink-0 rounded-2xl border p-3 dark:border-slate-800 ${isOver ? "bg-indigo-50 dark:bg-indigo-950/20" : "bg-slate-100/60 dark:bg-slate-900/60"}`}
    >
      <div className="mb-3 flex justify-between px-1">
        <h2 className="text-sm font-bold">{status}</h2>
        <span className="text-xs text-slate-400">{apps.length}</span>
      </div>
      <div className="space-y-3">
        {apps.map((a) => (
          <Item key={a.id} a={a} />
        ))}
      </div>
    </section>
  );
}
export default function Pipeline() {
  const { applications, refresh } = useAppStore();
  const apps = applications.filter((x) => !x.archived);
  const end = async (e: DragEndEvent) => {
    if (!e.over) return;
    const a = apps.find((x) => x.id === e.active.id);
    const status = e.over.id as ApplicationStatus;
    if (a && STATUSES.includes(status) && a.status !== status) {
      await repo.updateApplication({ ...a, status });
      await refresh();
    }
  };
  return (
    <>
      <div>
        <p className="text-sm font-semibold text-indigo-600">PIPELINE</p>
        <h1 className="mt-1 text-3xl font-bold">Application pipeline</h1>
        <p className="mt-2 text-slate-500">
          Drag opportunities between stages to keep your pipeline current.
        </p>
      </div>
      <DndContext onDragEnd={end}>
        <div className="mt-6 flex gap-4 overflow-x-auto pb-6">
          {STATUSES.map((s) => (
            <Column
              key={s}
              status={s}
              apps={apps.filter((a) => a.status === s)}
            />
          ))}
        </div>
      </DndContext>
    </>
  );
}
