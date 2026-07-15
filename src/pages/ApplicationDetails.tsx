import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge, Button, Card, Empty } from "../components/ui";
import { repo } from "../repositories";
import { useAppStore } from "../store/useAppStore";
export default function ApplicationDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const { applications, interviews, tasks, activities, refresh } =
    useAppStore();
  const a = applications.find((x) => x.id === id);
  if (!a)
    return (
      <Card>
        <Empty
          title="Application not found"
          body="This opportunity may have been removed."
        />
      </Card>
    );
  const relatedI = interviews.filter((x) => x.applicationId === a.id),
    relatedT = tasks.filter((x) => x.applicationId === a.id),
    relatedA = activities.filter((x) => x.applicationId === a.id);
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-100 text-lg font-bold text-indigo-700">
              {a.company.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold">{a.jobTitle}</h1>
              <p className="text-slate-500">
                {a.company} · {a.location}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge>{a.status}</Badge>
            <Badge>{a.priority} priority</Badge>
            <Badge>{a.workMode}</Badge>
            <Badge>{a.employmentType}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/applications/${a.id}/edit`}>
            <Button>
              <Pencil size={16} />
              Edit
            </Button>
          </Link>
          {a.jobUrl && (
            <a
              className="rounded-xl border p-2.5 dark:border-slate-700"
              href={a.jobUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={18} />
            </a>
          )}
          <button
            className="rounded-xl border p-2.5 text-red-500 dark:border-slate-700"
            onClick={async () => {
              if (confirm("Delete this application?")) {
                await repo.deleteApplication(a.id);
                await refresh();
                nav("/applications");
              }
            }}
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="font-semibold">Job details</h2>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              {[
                ["Applied", a.applicationDate],
                ["Source", a.source || "—"],
                [
                  "Salary",
                  a.salaryMin || a.salaryMax
                    ? `${a.currency} ${a.salaryMin || "—"} – ${a.salaryMax || "—"}`
                    : "—",
                ],
                ["Recruiter", a.recruiterName || "—"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs uppercase text-slate-400">{k}</dt>
                  <dd className="mt-1 text-sm font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            {a.description && (
              <>
                <h3 className="mt-7 font-semibold">Description</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {a.description}
                </p>
              </>
            )}
            {a.notes && (
              <>
                <h3 className="mt-7 font-semibold">Notes</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
                  {a.notes}
                </p>
              </>
            )}
          </Card>
          <Card className="p-6">
            <h2 className="font-semibold">Activity history</h2>
            <div className="mt-5 space-y-5">
              {relatedA.map((x) => (
                <div key={x.id} className="border-l-2 border-indigo-200 pl-4">
                  <p className="text-sm">{x.message}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(x.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold">Interviews ({relatedI.length})</h2>
            {relatedI.map((x) => (
              <div
                key={x.id}
                className="mt-3 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800"
              >
                <b>{x.type}</b>
                <p className="text-slate-500">
                  {x.date} · {x.time}
                </p>
              </div>
            ))}
          </Card>
          <Card className="p-5">
            <h2 className="font-semibold">Tasks ({relatedT.length})</h2>
            {relatedT.map((x) => (
              <div
                key={x.id}
                className="mt-3 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800"
              >
                <b className={x.completed ? "line-through" : ""}>{x.title}</b>
                <p className="text-slate-500">Due {x.dueDate}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
