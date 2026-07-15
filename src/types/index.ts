export const STATUSES = ['Saved','Applied','Screening','Interview','Technical Interview','Final Interview','Offer','Accepted','Rejected','Withdrawn'] as const;
export const PRIORITIES = ['Low','Medium','High'] as const;
export const WORK_MODES = ['Remote','Hybrid','On-site'] as const;
export const EMPLOYMENT_TYPES = ['Full-time','Part-time','Contract','Internship','Freelance'] as const;
export type ApplicationStatus = typeof STATUSES[number];
export type Priority = typeof PRIORITIES[number];
export type WorkMode = typeof WORK_MODES[number];
export type EmploymentType = typeof EMPLOYMENT_TYPES[number];

export interface JobApplication {
 id:string; company:string; logo?:string; jobTitle:string; description:string; jobUrl:string; location:string;
 workMode:WorkMode; employmentType:EmploymentType; salaryMin?:number; salaryMax?:number; currency:string;
 applicationDate:string; source:string; recruiterName:string; recruiterEmail:string; recruiterPhone:string;
 notes:string; tags:string[]; priority:Priority; status:ApplicationStatus; archived:boolean; demo?:boolean;
 createdAt:string; updatedAt:string;
}
export interface Interview {id:string; applicationId:string; type:string; round:string; date:string; time:string; interviewer:string; meetingUrl:string; location:string; notes:string; status:string; feedback:string; demo?:boolean; createdAt:string; updatedAt:string}
export interface Task {id:string; applicationId?:string; title:string; description:string; dueDate:string; priority:Priority; completed:boolean; demo?:boolean; createdAt:string; updatedAt:string}
export interface Activity {id:string; applicationId?:string; message:string; type:string; demo?:boolean; createdAt:string}
export interface Backup {version:number; exportedAt:string; applications:JobApplication[]; interviews:Interview[]; tasks:Task[]; activities:Activity[]}