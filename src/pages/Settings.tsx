import {
  Download,
  FileJson,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef } from "react";
import { z } from "zod";
import { Button, Card } from "../components/ui";
import { repo } from "../repositories";
import { useAppStore } from "../store/useAppStore";
const backupSchema = z.object({
  version: z.number(),
  exportedAt: z.string(),
  applications: z.array(z.object({ id: z.string() }).passthrough()),
  interviews: z.array(z.object({ id: z.string() }).passthrough()),
  tasks: z.array(z.object({ id: z.string() }).passthrough()),
  activities: z.array(z.object({ id: z.string() }).passthrough()),
});
const download = (name: string, text: string, type: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
};
export default function Settings() {
  const { applications, refresh } = useAppStore();
  const file = useRef<HTMLInputElement>(null);
  const exportJson = async () =>
    download(
      "jobflow-backup.json",
      JSON.stringify(await repo.backup(), null, 2),
      "application/json",
    );
  const csv = () => {
    const q = (v: string) => `"${v.replaceAll('"', '""')}"`;
    download(
      "applications.csv",
      [
        "Company,Job Title,Status,Priority,Location,Application Date",
        ...applications.map((a) =>
          [
            a.company,
            a.jobTitle,
            a.status,
            a.priority,
            a.location,
            a.applicationDate,
          ]
            .map(q)
            .join(","),
        ),
      ].join("\n"),
      "text/csv",
    );
  };
  const importFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const raw = JSON.parse(await f.text()) as unknown;
      const parsed = backupSchema.safeParse(raw);
      if (!parsed.success) throw new Error();
      const merge = confirm(
        "Press OK to merge with existing data. Press Cancel to replace all existing data.",
      );
      await repo.restore(raw as Awaited<ReturnType<typeof repo.backup>>, merge);
      await refresh();
      alert("Import completed.");
    } catch {
      alert("This backup file is invalid or corrupted.");
    }
    e.target.value = "";
  };
  return (
    <>
      <div>
        <p className="text-sm font-semibold text-indigo-600">SETTINGS</p>
        <h1 className="mt-1 text-3xl font-bold">Preferences & data</h1>
        <p className="mt-2 text-slate-500">
          Your data stays in this browser unless you export it.
        </p>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-semibold">Data portability</h2>
          <p className="mt-1 text-sm text-slate-500">
            Back up, restore, or move your local JobFlow data.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={exportJson}>
              <Download size={17} />
              Export JSON
            </Button>
            <button
              className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm dark:border-slate-700"
              onClick={() => file.current?.click()}
            >
              <Upload size={17} />
              Import JSON
            </button>
            <button
              className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm dark:border-slate-700"
              onClick={csv}
            >
              <FileJson size={17} />
              Export CSV
            </button>
            <input
              ref={file}
              hidden
              type="file"
              accept=".json"
              onChange={importFile}
            />
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold">Demo workspace</h2>
          <p className="mt-1 text-sm text-slate-500">
            Populate realistic opportunities, interviews, tasks and activity.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              onClick={async () => {
                await repo.seed();
                await refresh();
              }}
            >
              <Sparkles size={17} />
              Load demo data
            </Button>
            <button
              className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm dark:border-slate-700"
              onClick={async () => {
                if (confirm("Clear all demo records?")) {
                  await repo.clearDemo();
                  await refresh();
                }
              }}
            >
              <Trash2 size={17} />
              Clear demo
            </button>
          </div>
        </Card>
        <Card className="border-red-200 p-6 dark:border-red-900 lg:col-span-2">
          <h2 className="font-semibold text-red-600">Danger zone</h2>
          <p className="mt-1 text-sm text-slate-500">
            Permanently erase all locally stored applications, interviews, tasks
            and activity.
          </p>
          <button
            className="mt-5 flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white"
            onClick={async () => {
              if (confirm("This cannot be undone. Reset ALL JobFlow data?")) {
                await repo.reset();
                await refresh();
              }
            }}
          >
            <RotateCcw size={17} />
            Reset all application data
          </button>
        </Card>
      </div>
    </>
  );
}
