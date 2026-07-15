import { CalendarPlus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button, Card, Empty, inputClass } from "../components/ui";
import { repo } from "../repositories";
import { useAppStore } from "../store/useAppStore";
export default function Interviews() {
  const { interviews, applications, refresh } = useAppStore();
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    applicationId: "",
    type: "Technical interview",
    round: "Round 1",
    date: "",
    time: "",
    interviewer: "",
    meetingUrl: "",
    location: "Online",
    notes: "",
    status: "Scheduled",
    feedback: "",
  });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.applicationId || !form.date) return;
    await repo.addInterview(form);
    await refresh();
    setShow(false);
  };
  const sorted = [...interviews].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
  return (
    <>
      <div className="flex justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600">INTERVIEWS</p>
          <h1 className="mt-1 text-3xl font-bold">Interview schedule</h1>
        </div>
        <Button onClick={() => setShow(!show)}>
          <CalendarPlus size={17} />
          Schedule interview
        </Button>
      </div>
      {show && (
        <Card className="mt-6 p-5">
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            <select
              required
              className={inputClass}
              value={form.applicationId}
              onChange={(e) =>
                setForm({ ...form, applicationId: e.target.value })
              }
            >
              <option value="">Select application</option>
              {applications
                .filter((x) => !x.archived)
                .map((a) => (
                  <option value={a.id} key={a.id}>
                    {a.company} — {a.jobTitle}
                  </option>
                ))}
            </select>
            {(
              [
                "type",
                "round",
                "interviewer",
                "meetingUrl",
                "location",
              ] as const
            ).map((k) => (
              <input
                key={k}
                className={inputClass}
                placeholder={k}
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            ))}
            <input
              required
              type="date"
              className={inputClass}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <input
              type="time"
              className={inputClass}
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
            <Button>Save interview</Button>
          </form>
        </Card>
      )}
      <div className="mt-6 space-y-4">
        {sorted.length ? (
          sorted.map((i) => {
            const a = applications.find((x) => x.id === i.applicationId);
            return (
              <Card
                key={i.id}
                className="flex flex-wrap items-center gap-4 p-5"
              >
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 font-bold text-indigo-600 dark:bg-indigo-950">
                  {new Date(i.date + "T00:00").getDate()}
                </div>
                <div className="flex-1">
                  <h2 className="font-semibold">
                    {i.type} · {i.round}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {a?.company} — {a?.jobTitle}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {i.date} at {i.time || "TBD"} · {i.location}
                  </p>
                </div>
                <button
                  className="p-2 text-red-500"
                  onClick={async () => {
                    if (confirm("Delete interview?")) {
                      await repo.deleteInterview(i.id);
                      await refresh();
                    }
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </Card>
            );
          })
        ) : (
          <Card>
            <Empty
              title="No interviews scheduled"
              body="Add an interview when an application moves forward."
            />
          </Card>
        )}
      </div>
    </>
  );
}
