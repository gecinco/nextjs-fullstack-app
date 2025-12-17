'use server';

import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { signIn, signOut } from '@/lib/auth';
import { db } from '@/lib/db';
import { registerSchema } from '@/lib/validations/auth';

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if ((error as Error).message.includes('NEXT_REDIRECT')) {
      throw error;
    }
    return { error: 'Credenciais inválidas' };
  }
}

export async function register(formData: FormData) {
  const rawData = {
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  };

  const result = registerSchema.safeParse(rawData);

  if (!result.success) {
    return { error: result.error.errors[0]?.message || 'Dados inválidos' };
  }

  const existingUser = await db.user.findUnique({
    where: { email: result.data.email },
  });

  if (existingUser) {
    return { error: 'Email já está em uso' };
  }

  const hashedPassword = await bcrypt.hash(result.data.password, 10);

  try {
    await db.user.create({
      data: {
        name: result.data.name,
        email: result.data.email,
        password: hashedPassword,
      },
    });

    // Auto login after registration
    await signIn('credentials', {
      email: result.data.email,
      password: result.data.password,
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if ((error as Error).message.includes('NEXT_REDIRECT')) {
      throw error;
    }
    return { error: 'Erro ao criar conta' };
  }
}

export async function logout() {
  await signOut({ redirectTo: '/' });
}

export async function loginWithGoogle() {
  await signIn('google', { redirectTo: '/dashboard' });
}

export async function loginWithGithub() {
  await signIn('github', { redirectTo: '/dashboard' });
}
