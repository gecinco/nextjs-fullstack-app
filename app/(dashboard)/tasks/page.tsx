import { Suspense } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getTasks } from '@/lib/actions/tasks';
import { TaskCard } from '@/components/tasks/task-card';
import { Button } from '@/components/ui/button';

interface TasksPageProps {
  searchParams: { filter?: 'all' | 'pending' | 'completed' };
}

async function TaskList({ filter }: { filter?: 'all' | 'pending' | 'completed' }) {
  const tasks = await getTasks(filter);

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">Nenhuma tarefa encontrada</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}

export default function TasksPage({ searchParams }: TasksPageProps) {
  const filter = searchParams.filter || 'all';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tarefas</h1>
          <p className="text-muted-foreground">Gerencie suas tarefas</p>
        </div>
        <Link href="/tasks/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nova Tarefa
          </Button>
        </Link>
      </div>

      <div className="flex gap-2">
        <Link href="/tasks">
          <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm">
            Todas
          </Button>
        </Link>
        <Link href="/tasks?filter=pending">
          <Button variant={filter === 'pending' ? 'default' : 'outline'} size="sm">
            Pendentes
          </Button>
        </Link>
        <Link href="/tasks?filter=completed">
          <Button variant={filter === 'completed' ? 'default' : 'outline'} size="sm">
            Concluídas
          </Button>
        </Link>
      </div>

      <Suspense fallback={
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      }>
        <TaskList filter={filter} />
      </Suspense>
    </div>
  );
}
