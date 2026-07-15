import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Card, inputClass } from "../components/ui";
import { repo } from "../repositories";
import {
  applicationSchema,
  type ApplicationFormValues,
} from "../schemas/application";
import { useAppStore } from "../store/useAppStore";
import { EMPLOYMENT_TYPES, PRIORITIES, STATUSES, WORK_MODES } from "../types";
export default function ApplicationForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const { applications, refresh } = useAppStore();
  const existing = applications.find((x) => x.id === id);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      company: "",
      jobTitle: "",
      description: "",
      jobUrl: "",
      location: "",
      workMode: "Remote",
      employmentType: "Full-time",
      currency: "INR",
      applicationDate: new Date().toISOString().slice(0, 10),
      source: "",
      recruiterName: "",
      recruiterEmail: "",
      recruiterPhone: "",
      notes: "",
      tags: "",
      priority: "Medium",
      status: "Saved",
    },
  });
  useEffect(() => {
    if (existing) reset({ ...existing, tags: existing.tags.join(", ") });
  }, [existing, reset]);
  useEffect(() => {
    const fn = (e: BeforeUnloadEvent) => {
      if (isDirty) e.preventDefault();
    };
    addEventListener("beforeunload", fn);
    return () => removeEventListener("beforeunload", fn);
  }, [isDirty]);
  const onSubmit = async (v: ApplicationFormValues) => {
    const data = {
      ...v,
      tags: v.tags
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    };
    if (existing) await repo.updateApplication({ ...existing, ...data });
    else await repo.createApplication(data);
    await refresh();
    nav("/applications");
  };
  const fields = [
    ["Company", "company"],
    ["Job title", "jobTitle"],
    ["Location", "location"],
    ["Job posting URL", "jobUrl"],
    ["Application source", "source"],
    ["Recruiter name", "recruiterName"],
    ["Recruiter email", "recruiterEmail"],
    ["Recruiter phone", "recruiterPhone"],
    ["Salary minimum", "salaryMin"],
    ["Salary maximum", "salaryMax"],
    ["Currency", "currency"],
    ["Application date", "applicationDate"],
  ] as const;
  return (
    <>
      <div>
        <p className="text-sm font-semibold text-indigo-600">
          {existing ? "EDIT" : "NEW"} APPLICATION
        </p>
        <h1 className="mt-1 text-3xl font-bold">
          {existing ? "Update opportunity" : "Add an opportunity"}
        </h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
        <Card className="p-5 md:p-6">
          <h2 className="font-semibold">Job information</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {fields.map(([label, key]) => (
              <label key={key} className="text-sm font-medium">
                {label}

                {["company", "jobTitle"].includes(key) && (
                  <span className="text-red-500"> *</span>
                )}

                <input
                  type={
                    key === "applicationDate"
                      ? "date"
                      : key.startsWith("salary")
                        ? "number"
                        : "text"
                  }
                  className={inputClass + " mt-2"}
                  {...register(
                    key,
                    key === "salaryMin" || key === "salaryMax"
                      ? {
                          setValueAs: (value) =>
                            value === "" ? undefined : Number(value),
                        }
                      : undefined,
                  )}
                />

                {key in errors && (
                  <span className="mt-1 block text-xs text-red-500">
                    {errors[key]?.message}
                  </span>
                )}
              </label>
            ))}
            <label className="text-sm font-medium">
              Work mode
              <select
                className={inputClass + " mt-2"}
                {...register("workMode")}
              >
                {WORK_MODES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Employment type
              <select
                className={inputClass + " mt-2"}
                {...register("employmentType")}
              >
                {EMPLOYMENT_TYPES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Priority
              <select
                className={inputClass + " mt-2"}
                {...register("priority")}
              >
                {PRIORITIES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Status
              <select className={inputClass + " mt-2"} {...register("status")}>
                {STATUSES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium md:col-span-2">
              Tags{" "}
              <span className="font-normal text-slate-400">
                (comma separated)
              </span>
              <input className={inputClass + " mt-2"} {...register("tags")} />
            </label>
            <label className="text-sm font-medium md:col-span-2">
              Job description
              <textarea
                rows={6}
                className={inputClass + " mt-2"}
                {...register("description")}
              />
            </label>
            <label className="text-sm font-medium md:col-span-2">
              Notes
              <textarea
                rows={5}
                className={inputClass + " mt-2"}
                {...register("notes")}
              />
            </label>
          </div>
        </Card>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="rounded-xl border px-5 py-2.5 text-sm dark:border-slate-700"
            onClick={() => nav(-1)}
          >
            Cancel
          </button>
          <Button disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save application"}
          </Button>
        </div>
      </form>
    </>
  );
}
