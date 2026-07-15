import {
  Archive,
  Copy,
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge, Button, Card, Empty, inputClass } from "../components/ui";
import { repo } from "../repositories";
import { useAppStore } from "../store/useAppStore";
import { PRIORITIES, STATUSES } from "../types";
export default function Applications() {
  const { applications, search, refresh } = useAppStore();
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [archived, setArchived] = useState(false);
  const nav = useNavigate();
  const rows = useMemo(
    () =>
      applications
        .filter(
          (a) =>
            a.archived === archived &&
            (!search ||
              [a.company, a.jobTitle, a.location, ...a.tags]
                .join(" ")
                .toLowerCase()
                .includes(search.toLowerCase())) &&
            (!status || a.status === status) &&
            (!priority || a.priority === priority),
        )
        .sort((a, b) => b.applicationDate.localeCompare(a.applicationDate)),
    [applications, search, status, priority, archived],
  );
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600">APPLICATIONS</p>
          <h1 className="mt-1 text-3xl font-bold">All opportunities</h1>
          <p className="mt-2 text-slate-500">
            {rows.length} {archived ? "archived" : "active"} applications
          </p>
        </div>
        <Button onClick={() => nav("/applications/new")}>
          Add application
        </Button>
      </div>
      <Card className="mt-6 p-4">
        <div className="flex flex-wrap gap-3">
          <select
            className={inputClass + " max-w-52"}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUSES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select
            className={inputClass + " max-w-52"}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button
            className="rounded-xl border px-4 text-sm dark:border-slate-700"
            onClick={() => setArchived(!archived)}
          >
            {archived ? "Show active" : "View archive"}
          </button>
          {(status || priority) && (
            <button
              className="text-sm text-indigo-600"
              onClick={() => {
                setStatus("");
                setPriority("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      </Card>
      {rows.length === 0 ? (
        <Card className="mt-6">
          <Empty
            title="No applications found"
            body="Add an opportunity or adjust your filters."
          />
        </Card>
      ) : (
        <>
          <div className="mt-6 hidden overflow-hidden rounded-2xl border bg-white dark:border-slate-800 dark:bg-slate-900 md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                <tr>
                  <th className="p-4">Company / Role</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Applied</th>
                  <th>Location</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b last:border-0 dark:border-slate-800"
                  >
                    <td className="p-4">
                      <Link
                        to={`/applications/${a.id}`}
                        className="font-semibold hover:text-indigo-600"
                      >
                        {a.company}
                      </Link>
                      <p className="text-slate-500">{a.jobTitle}</p>
                    </td>
                    <td>
                      <Badge>{a.status}</Badge>
                    </td>
                    <td>{a.priority}</td>
                    <td>{a.applicationDate}</td>
                    <td>{a.location || "—"}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-1">
                        <Link
                          title="View"
                          className="p-2"
                          to={`/applications/${a.id}`}
                        >
                          <Eye size={17} />
                        </Link>
                        <Link
                          title="Edit"
                          className="p-2"
                          to={`/applications/${a.id}/edit`}
                        >
                          <Pencil size={17} />
                        </Link>
                        <button
                          title="Duplicate"
                          className="p-2"
                          onClick={async () => {
                            await repo.createApplication({
                              ...a,
                              company: a.company + " Copy",
                              demo: false,
                            });
                            await refresh();
                          }}
                        >
                          <Copy size={17} />
                        </button>
                        <button
                          title={a.archived ? "Restore" : "Archive"}
                          className="p-2"
                          onClick={async () => {
                            await repo.updateApplication({
                              ...a,
                              archived: !a.archived,
                            });
                            await refresh();
                          }}
                        >
                          <Archive size={17} />
                        </button>
                        <button
                          title="Delete"
                          className="p-2 text-red-500"
                          onClick={async () => {
                            if (
                              confirm(
                                "Permanently delete this application and related records?",
                              )
                            ) {
                              await repo.deleteApplication(a.id);
                              await refresh();
                            }
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 grid gap-4 md:hidden">
            {rows.map((a) => (
              <Card key={a.id} className="p-4">
                <div className="flex justify-between">
                  <div>
                    <Link className="font-bold" to={`/applications/${a.id}`}>
                      {a.company}
                    </Link>
                    <p className="text-sm text-slate-500">{a.jobTitle}</p>
                  </div>
                  <MoreHorizontal />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge>{a.status}</Badge>
                  <Badge>{a.priority}</Badge>
                  <Badge>{a.workMode}</Badge>
                </div>
                <p className="mt-4 text-xs text-slate-500">
                  {a.location} · {a.applicationDate}
                </p>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  );
}
