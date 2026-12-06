import { Board } from "@/components/board";
import { tasks } from "@/lib/mock-data";

export default function BoardPage() {
  return <Board initialTasks={tasks} />;
}
