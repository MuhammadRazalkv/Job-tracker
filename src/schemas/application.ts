import { z } from "zod";
import { EMPLOYMENT_TYPES, PRIORITIES, STATUSES, WORK_MODES } from "../types";
export const applicationSchema = z.object({
  company: z.string().min(1, "Company is required"),
  jobTitle: z.string().min(1, "Job title is required"),
  description: z.string(),
  jobUrl: z.string(),
  location: z.string(),
  workMode: z.enum(WORK_MODES),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  currency: z.string(),
  applicationDate: z.string().min(1),
  source: z.string(),
  recruiterName: z.string(),
  recruiterEmail: z.union([
    z.literal(""),
    z.string().email("Enter a valid email"),
  ]),
  recruiterPhone: z.string(),
  notes: z.string(),
  tags: z.string(),
  priority: z.enum(PRIORITIES),
  status: z.enum(STATUSES),
});
export type ApplicationFormValues = z.infer<typeof applicationSchema>;
