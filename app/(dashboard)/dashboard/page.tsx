import { Suspense } from 'react';
import { getTaskStats, getTasks } from '@/lib/actions/tasks';
import { TaskCard } from '@/components/tasks/task-card';
import { StatsCard } from '@/components/dashboard/stats-card';
import { CheckCircle2, Clock, AlertTriangle, ListTodo } from 'lucide-react';

async function Stats() {
  const stats = await getTaskStats();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Total de Tarefas"
        value={stats.total}
        icon={<ListTodo className="h-4 w-4 text-muted-foreground" />}
      />
      <StatsCard
        title="Concluídas"
        value={stats.completed}
        icon={<CheckCircle2 className="h-4 w-4 text-green-500" />}
        trend={stats.total > 0 ? `${Math.round((stats.completed / stats.total) * 100)}%` : '0%'}
      />
      <StatsCard
        title="Pendentes"
        value={stats.pending}
        icon={<Clock className="h-4 w-4 text-yellow-500" />}
      />
      <StatsCard
        title="Atrasadas"
        value={stats.overdue}
        icon={<AlertTriangle className="h-4 w-4 text-red-500" />}
      />
    </div>
  );
}

async function RecentTasks() {
  const tasks = await getTasks('pending');
  const recentTasks = tasks.slice(0, 5);

  if (recentTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <ListTodo className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold">Nenhuma tarefa pendente</h3>
        <p className="text-muted-foreground">Crie sua primeira tarefa para começar!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recentTasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral das suas tarefas</p>
      </div>

      <Suspense fallback={<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>}>
        <Stats />
      </Suspense>

      <div>
        <h2 className="text-xl font-semibold mb-4">Tarefas Pendentes</h2>
        <Suspense fallback={<div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>}>
          <RecentTasks />
        </Suspense>
      </div>
    </div>
  );
}
