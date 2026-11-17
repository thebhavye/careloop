"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { INITIAL_TASKS, PROJECTS, TEAM } from "@/lib/demo-data";
import type { NewTaskInput, Task, TaskStatus } from "@/lib/types";

type DemoDataContextValue = {
  tasks: Task[];
  projects: typeof PROJECTS;
  team: typeof TEAM;
  addTask: (input: NewTaskInput) => Task;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  resetDemoData: () => void;
};

const DemoDataContext = createContext<DemoDataContextValue | null>(null);

function seedTasks() {
  return INITIAL_TASKS.map((task) => ({ ...task }));
}

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const nextTaskNumber = useRef(INITIAL_TASKS.length + 1);

  const addTask = useCallback((input: NewTaskInput) => {
    const task: Task = {
      id: `t-${String(nextTaskNumber.current).padStart(2, "0")}`,
      title: input.title,
      projectId: input.projectId,
      assigneeId: input.assigneeId,
      status: "todo",
      priority: input.priority,
      dueDate: input.dueDate,
    };
    nextTaskNumber.current += 1;
    setTasks((current) => [task, ...current]);
    return task;
  }, []);

  const updateTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status } : task)),
    );
  }, []);

  const resetDemoData = useCallback(() => {
    nextTaskNumber.current = INITIAL_TASKS.length + 1;
    setTasks(seedTasks());
  }, []);

  const value = useMemo(
    () => ({
      tasks,
      projects: PROJECTS,
      team: TEAM,
      addTask,
      updateTaskStatus,
      resetDemoData,
    }),
    [tasks, addTask, updateTaskStatus, resetDemoData],
  );

  return (
    <DemoDataContext.Provider value={value}>
      {children}
    </DemoDataContext.Provider>
  );
}

export function useDemoData() {
  const context = useContext(DemoDataContext);
  if (!context) {
    throw new Error("useDemoData must be used inside DemoDataProvider");
  }
  return context;
}
