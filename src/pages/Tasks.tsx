import { Check, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, Empty, inputClass } from "../components/ui";
import { repo } from "../repositories";
import { useAppStore } from "../store/useAppStore";
import type { Priority } from "../types";
export default function Tasks() {
  const { tasks, applications, refresh } = useAppStore();
  const [filter, setFilter] = useState("All");
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [app, setApp] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  const list = useMemo(
    () =>
      tasks
        .filter(
          (t) =>
            filter === "All" ||
            (filter === "Completed" && t.completed) ||
            (filter === "Today" && !t.completed && t.dueDate === today) ||
            (filter === "Overdue" && !t.completed && t.dueDate < today) ||
            (filter === "Upcoming" && !t.completed && t.dueDate > today),
        )
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [tasks, filter, today],
  );
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !due) return;
    await repo.addTask({
      title,
      description: "",
      dueDate: due,
      priority: "Medium" as Priority,
      completed: false,
      applicationId: app || undefined,
    });
    await refresh();
    setTitle("");
    setDue("");
  };
  return (
    <>
      <div>
        <p className="text-sm font-semibold text-indigo-600">TASKS</p>
        <h1 className="mt-1 text-3xl font-bold">Tasks & follow-ups</h1>
        <p className="mt-2 text-slate-500">
          Keep the small actions from slipping through the cracks.
        </p>
      </div>
      <Card className="mt-6 p-4">
        <form onSubmit={add} className="flex flex-col gap-3 md:flex-row">
          <input
            className={inputClass}
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className={inputClass + " md:max-w-44"}
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
          <select
            className={inputClass + " md:max-w-64"}
            value={app}
            onChange={(e) => setApp(e.target.value)}
          >
            <option value="">No related application</option>
            {applications
              .filter((x) => !x.archived)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.company}
                </option>
              ))}
          </select>
          <Button>
            <Plus size={17} />
            Add
          </Button>
        </form>
      </Card>
      <div className="mt-5 flex gap-2 overflow-x-auto">
        {["All", "Today", "Upcoming", "Overdue", "Completed"].map((x) => (
          <button
            key={x}
            onClick={() => setFilter(x)}
            className={`rounded-full px-4 py-2 text-sm ${filter === x ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-white dark:bg-slate-900"}`}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="mt-5 space-y-3">
        {list.length ? (
          list.map((t) => (
            <Card key={t.id} className="flex items-center gap-4 p-4">
              <button
                aria-label="Toggle task"
                onClick={async () => {
                  await repo.updateTask({ ...t, completed: !t.completed });
                  await refresh();
                }}
                className={`grid h-6 w-6 place-items-center rounded-full border ${t.completed ? "bg-indigo-600 text-white" : ""}`}
              >
                {t.completed && <Check size={14} />}
              </button>
              <div className="flex-1">
                <p
                  className={`font-medium ${t.completed ? "line-through text-slate-400" : ""}`}
                >
                  {t.title}
                </p>
                <p className="text-xs text-slate-500">
                  Due {t.dueDate} ·{" "}
                  {applications.find((a) => a.id === t.applicationId)
                    ?.company || "General"}
                </p>
              </div>
              <button
                className="p-2 text-red-500"
                onClick={async () => {
                  await repo.deleteTask(t.id);
                  await refresh();
                }}
              >
                <Trash2 size={17} />
              </button>
            </Card>
          ))
        ) : (
          <Card>
            <Empty
              title="No tasks here"
              body="You're all caught up in this view."
            />
          </Card>
        )}
      </div>
    </>
  );
}
