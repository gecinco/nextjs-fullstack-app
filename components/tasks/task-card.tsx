'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CheckCircle2, Circle, Clock, Trash2, MoreHorizontal } from 'lucide-react';
import { toggleTaskComplete, deleteTask } from '@/lib/actions/tasks';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';

interface Task {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate: Date | null;
  createdAt: Date;
}

interface TaskCardProps {
  task: Task;
}

const priorityColors = {
  LOW: 'bg-slate-500',
  MEDIUM: 'bg-blue-500',
  HIGH: 'bg-orange-500',
  URGENT: 'bg-red-500',
};

const priorityLabels = {
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta',
  URGENT: 'Urgente',
};

export function TaskCard({ task }: TaskCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleToggle = async () => {
    setIsLoading(true);
    const result = await toggleTaskComplete(task.id);
    setIsLoading(false);

    if (result.error) {
      toast({ title: 'Erro', description: result.error, variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    const result = await deleteTask(task.id);
    setIsLoading(false);

    if (result.error) {
      toast({ title: 'Erro', description: result.error, variant: 'destructive' });
    } else {
      toast({ title: 'Sucesso', description: 'Tarefa excluída' });
    }
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;

  return (
    <div
      className={cn(
        'flex items-center gap-4 rounded-lg border bg-card p-4 transition-opacity',
        task.completed && 'opacity-60',
        isOverdue && 'border-red-500/50'
      )}
    >
      <button onClick={handleToggle} disabled={isLoading} className="flex-shrink-0">
        {task.completed ? (
          <CheckCircle2 className="h-6 w-6 text-green-500" />
        ) : (
          <Circle className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3
            className={cn(
              'font-medium truncate',
              task.completed && 'line-through text-muted-foreground'
            )}
          >
            {task.title}
          </h3>
          <span
            className={cn(
              'flex-shrink-0 h-2 w-2 rounded-full',
              priorityColors[task.priority]
            )}
            title={priorityLabels[task.priority]}
          />
        </div>

        {task.description && (
          <p className="text-sm text-muted-foreground truncate">{task.description}</p>
        )}

        {task.dueDate && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs mt-1',
              isOverdue ? 'text-red-500' : 'text-muted-foreground'
            )}
          >
            <Clock className="h-3 w-3" />
            {format(new Date(task.dueDate), "dd 'de' MMM, HH:mm", { locale: ptBR })}
          </div>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" disabled={isLoading}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleDelete} className="text-destructive">
            <Trash2 className="mr-2 h-4 w-4" />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
