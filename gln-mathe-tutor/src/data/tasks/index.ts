import type { Task } from '../types'
import { ilaTasks } from './ila'
import { scriptTasks } from './script'
import { neuTasks } from './neu'

export const allTasks: Task[] = [...ilaTasks, ...scriptTasks, ...neuTasks]
export const originalTasks = allTasks.filter((t) => t.original || t.erweitert)
export const taskById: Record<string, Task> = Object.fromEntries(allTasks.map((t) => [t.id, t]))
