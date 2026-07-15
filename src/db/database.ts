import Dexie, { type EntityTable } from 'dexie';
import type { Activity, Interview, JobApplication, Task } from '../types';
export class JobTrackerDB extends Dexie {
 applications!: EntityTable<JobApplication,'id'>; interviews!: EntityTable<Interview,'id'>; tasks!: EntityTable<Task,'id'>; activities!: EntityTable<Activity,'id'>;
 constructor(){super('JobFlowDB');this.version(1).stores({applications:'id,company,jobTitle,status,priority,applicationDate,updatedAt,archived,demo',interviews:'id,applicationId,date,status,demo',tasks:'id,applicationId,dueDate,completed,priority,demo',activities:'id,applicationId,createdAt,type,demo'});}
}
export const db = new JobTrackerDB();