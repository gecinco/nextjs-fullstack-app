'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { createTaskSchema, updateTaskSchema } from '@/lib/validations/task';

export async function createTask(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: 'Não autorizado' };
  }

  const rawData = {
    title: formData.get('title'),
    description: formData.get('description') || undefined,
    priority: formData.get('priority') || 'MEDIUM',
    dueDate: formData.get('dueDate') || null,
  };

  const result = createTaskSchema.safeParse(rawData);

  if (!result.success) {
    return { error: result.error.errors[0]?.message || 'Dados inválidos' };
  }

  try {
    const task = await db.task.create({
      data: {
        title: result.data.title,
        description: result.data.description,
        priority: result.data.priority,
        dueDate: result.data.dueDate ? new Date(result.data.dueDate) : null,
        userId: session.user.id,
      },
    });

    revalidatePath('/dashboard');
    revalidatePath('/tasks');

    return { success: true, task };
  } catch (error) {
    return { error: 'Erro ao criar tarefa' };
  }
}

export async function updateTask(id: string, formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: 'Não autorizado' };
  }

  const rawData = {
    title: formData.get('title') || undefined,
    description: formData.get('description') || undefined,
    priority: formData.get('priority') || undefined,
    dueDate: formData.get('dueDate') || undefined,
    completed: formData.get('completed') === 'true',
  };

  const result = updateTaskSchema.safeParse(rawData);

  if (!result.success) {
    return { error: result.error.errors[0]?.message || 'Dados inválidos' };
  }

  try {
    const task = await db.task.update({
      where: { id, userId: session.user.id },
      data: {
        ...result.data,
        dueDate: result.data.dueDate ? new Date(result.data.dueDate) : undefined,
      },
    });

    revalidatePath('/dashboard');
    revalidatePath('/tasks');
    revalidatePath(`/tasks/${id}`);

    return { success: true, task };
  } catch (error) {
    return { error: 'Erro ao atualizar tarefa' };
  }
}

export async function toggleTaskComplete(id: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: 'Não autorizado' };
  }

  try {
    const task = await db.task.findUnique({
      where: { id, userId: session.user.id },
    });

    if (!task) {
      return { error: 'Tarefa não encontrada' };
    }

    await db.task.update({
      where: { id },
      data: { completed: !task.completed },
    });

    revalidatePath('/dashboard');
    revalidatePath('/tasks');

    return { success: true };
  } catch (error) {
    return { error: 'Erro ao atualizar tarefa' };
  }
}

export async function deleteTask(id: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: 'Não autorizado' };
  }

  try {
    await db.task.delete({
      where: { id, userId: session.user.id },
    });

    revalidatePath('/dashboard');
    revalidatePath('/tasks');

    return { success: true };
  } catch (error) {
    return { error: 'Erro ao excluir tarefa' };
  }
}

export async function getTasks(filter?: 'all' | 'pending' | 'completed') {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  const where: { userId: string; completed?: boolean } = {
    userId: session.user.id,
  };

  if (filter === 'pending') {
    where.completed = false;
  } else if (filter === 'completed') {
    where.completed = true;
  }

  return db.task.findMany({
    where,
    orderBy: [{ completed: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
    include: { tags: true },
  });
}

export async function getTaskStats() {
  const session = await auth();

  if (!session?.user?.id) {
    return { total: 0, completed: 0, pending: 0, overdue: 0 };
  }

  const [total, completed, overdue] = await Promise.all([
    db.task.count({ where: { userId: session.user.id } }),
    db.task.count({ where: { userId: session.user.id, completed: true } }),
    db.task.count({
      where: {
        userId: session.user.id,
        completed: false,
        dueDate: { lt: new Date() },
      },
    }),
  ]);

  return {
    total,
    completed,
    pending: total - completed,
    overdue,
  };
}
