import prisma from "../config/prisma.js";

export function getResidences(user) {
  return prisma.residence.findMany({
    where: user.role === "ADMIN" ? {} : { userId: user.id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      room: true,
      application: true,
    },
    orderBy: { checkInDate: "desc" },
  });
}

export function getResidenceById(id, user) {
  return prisma.residence.findFirst({
    where: user.role === "ADMIN" ? { id } : { id, userId: user.id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      room: true,
      application: true,
    },
  });
}

export async function createResidence(data) {
  return prisma.$transaction(async (tx) => {
    const checkInDate = data.checkInDate
      ? new Date(data.checkInDate)
      : new Date();

    const checkOutDate = data.checkOutDate ? new Date(data.checkOutDate) : null;

    if (checkOutDate && checkOutDate <= checkInDate) {
      const error = new Error(
        "Дата выселения должна быть позже даты заселения",
      );
      error.status = 400;
      throw error;
    }

    const room = await tx.room.findUnique({
      where: { id: data.roomId },
    });

    if (!room) {
      const error = new Error("Комната не найдена");
      error.status = 404;
      throw error;
    }

    if (room.status === "MAINTENANCE") {
      const error = new Error(
        "Нельзя заселить жильца в комнату на обслуживании",
      );
      error.status = 409;
      throw error;
    }

    const application = await tx.application.findUnique({
      where: { id: data.applicationId },
    });

    if (!application) {
      const error = new Error("Заявка не найдена");
      error.status = 404;
      throw error;
    }

    if (
      application.status !== "APPROVED" ||
      application.userId !== data.userId
    ) {
      const error = new Error(
        "Для заселения нужна одобренная заявка этого пользователя",
      );
      error.status = 409;
      throw error;
    }

    const existingResidence = await tx.residence.findFirst({
      where: {
        applicationId: data.applicationId,
      },
    });

    if (existingResidence) {
      const error = new Error(
        "По этой заявке уже существует запись о заселении",
      );
      error.status = 409;
      throw error;
    }

    const existingActiveResidence = await tx.residence.findFirst({
      where: {
        userId: data.userId,
        status: "ACTIVE",
      },
    });

    if (existingActiveResidence) {
      const error = new Error("У пользователя уже есть активное заселение");
      error.status = 409;
      throw error;
    }

    const activeCount = await tx.residence.count({
      where: {
        roomId: data.roomId,
        status: "ACTIVE",
      },
    });

    if (activeCount >= room.capacity) {
      const error = new Error("В комнате нет свободных мест");
      error.status = 409;
      throw error;
    }

    const residence = await tx.residence.create({
      data: {
        userId: data.userId,
        roomId: data.roomId,
        applicationId: data.applicationId,
        checkInDate,
        checkOutDate,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        room: true,
      },
    });

    const newActiveCount = activeCount + 1;

    await tx.room.update({
      where: { id: data.roomId },
      data: {
        status: newActiveCount >= room.capacity ? "OCCUPIED" : "AVAILABLE",
      },
    });

    return residence;
  });
}

export async function updateResidence(id, data) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.residence.findUnique({
      where: { id },
      include: { room: true },
    });

    if (!existing) {
      const error = new Error("Запись о заселении не найдена");
      error.status = 404;
      throw error;
    }

    const newCheckOutDate =
      data.checkOutDate !== undefined
        ? data.checkOutDate
          ? new Date(data.checkOutDate)
          : null
        : existing.checkOutDate;

    if (newCheckOutDate && newCheckOutDate <= existing.checkInDate) {
      const error = new Error(
        "Дата выселения должна быть позже даты заселения",
      );
      error.status = 400;
      throw error;
    }

    const newStatus = data.status ?? existing.status;

    if (newStatus === "COMPLETED" && !newCheckOutDate) {
      const error = new Error(
        "Для завершения заселения укажите дату выселения",
      );
      error.status = 400;
      throw error;
    }

    if (newStatus === "ACTIVE" && newCheckOutDate) {
      const error = new Error(
        "Для активного заселения дата выселения должна отсутствовать",
      );
      error.status = 400;
      throw error;
    }

    const residence = await tx.residence.update({
      where: { id },
      data: {
        ...(data.checkOutDate !== undefined
          ? { checkOutDate: newCheckOutDate }
          : {}),
        ...(data.status !== undefined ? { status: newStatus } : {}),
      },
      include: {
        room: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    const activeCount = await tx.residence.count({
      where: {
        roomId: existing.roomId,
        status: "ACTIVE",
      },
    });

    await tx.room.update({
      where: { id: existing.roomId },
      data: {
        status:
          existing.room.status === "MAINTENANCE"
            ? "MAINTENANCE"
            : activeCount >= existing.room.capacity
              ? "OCCUPIED"
              : "AVAILABLE",
      },
    });

    return residence;
  });
}

export async function deleteResidence(id) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.residence.findUnique({
      where: { id },
      include: { room: true },
    });

    if (!existing) {
      const error = new Error("Запись о заселении не найдена");
      error.status = 404;
      throw error;
    }

    await tx.residence.delete({
      where: { id },
    });

    const activeCount = await tx.residence.count({
      where: {
        roomId: existing.roomId,
        status: "ACTIVE",
      },
    });

    await tx.room.update({
      where: { id: existing.roomId },
      data: {
        status:
          existing.room.status === "MAINTENANCE"
            ? "MAINTENANCE"
            : activeCount >= existing.room.capacity
              ? "OCCUPIED"
              : "AVAILABLE",
      },
    });
  });
}