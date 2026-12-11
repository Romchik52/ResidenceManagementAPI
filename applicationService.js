import prisma from '../config/prisma.js';

export function getApplications(user) {
  return prisma.application.findMany({
    where: user.role === 'ADMIN' ? {} : { userId: user.id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      residence: { include: { room: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
}

export function getApplicationById(id, user) {
  return prisma.application.findFirst({
    where: user.role === 'ADMIN' ? { id } : { id, userId: user.id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      residence: { include: { room: true } }
    }
  });
}

export function createApplication(userId, data) {
  return prisma.application.create({
    data: { ...data, userId },
    include: { user: { select: { id: true, name: true, email: true } } }
  });
}

export async function updateApplication(id, user, data) {
  const existing = await prisma.application.findFirst({
    where: user.role === 'ADMIN' ? { id } : { id, userId: user.id }
  });
  if (!existing) return null;

  if (user.role !== 'ADMIN') {
    if (existing.status !== 'PENDING') {
      const error = new Error('Изменять можно только заявки со статусом PENDING');
      error.status = 409;
      throw error;
    }
    if (data.status || data.userId) {
      const error = new Error('Пользователь не может менять статус заявки или её владельца');
      error.status = 403;
      throw error;
    }
  }

  return prisma.application.update({
    where: { id },
    data,
    include: { user: { select: { id: true, name: true, email: true } } }
  });
}

export async function deleteApplication(id, user) {
  const existing = await prisma.application.findFirst({
    where: user.role === 'ADMIN' ? { id } : { id, userId: user.id }
  });
  if (!existing) return null;
  if (user.role !== 'ADMIN' && existing.status !== 'PENDING') {
    const error = new Error('Удалять можно только заявки со статусом PENDING');
    error.status = 409;
    throw error;
  }
  return prisma.application.delete({ where: { id } });
}
