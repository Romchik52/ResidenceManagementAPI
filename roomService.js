import prisma from "../config/prisma.js";

export function getRooms() {
  return prisma.room.findMany({
    orderBy: { number: "asc" },
  });
}

export function getRoomById(id) {
  return prisma.room.findUnique({
    where: { id },
    include: {
      residences: {
        where: { status: "ACTIVE" },
        select: {
          id: true,
          userId: true,
          checkInDate: true,
        },
      },
    },
  });
}

export async function createRoom(data) {
  if (data.status === "OCCUPIED") {
    const error = new Error(
      "Нельзя создать комнату со статусом OCCUPIED без жильцов",
    );
    error.status = 400;
    throw error;
  }

  return prisma.room.create({
    data: {
      ...data,
      status: data.status === "MAINTENANCE" ? "MAINTENANCE" : "AVAILABLE",
    },
  });
}

export async function updateRoom(id, data) {
  return prisma.$transaction(async (tx) => {
    const room = await tx.room.findUnique({
      where: { id },
    });

    if (!room) {
      const error = new Error("Комната не найдена");
      error.status = 404;
      throw error;
    }

    const activeCount = await tx.residence.count({
      where: {
        roomId: id,
        status: "ACTIVE",
      },
    });

    if (data.capacity !== undefined && data.capacity < activeCount) {
      const error = new Error(
        "Нельзя установить вместимость меньше количества проживающих",
      );
      error.status = 409;
      throw error;
    }

    if (data.status === "OCCUPIED" && activeCount < room.capacity) {
      const error = new Error(
        "Нельзя установить OCCUPIED, пока в комнате есть свободные места",
      );
      error.status = 409;
      throw error;
    }

    if (data.status === "AVAILABLE" && activeCount >= room.capacity) {
      const error = new Error(
        "Нельзя установить AVAILABLE для заполненной комнаты",
      );
      error.status = 409;
      throw error;
    }

    if (data.status === "MAINTENANCE" && activeCount > 0) {
      const error = new Error(
        "Нельзя перевести комнату на обслуживание, пока в ней проживают люди",
      );
      error.status = 409;
      throw error;
    }

    return tx.room.update({
      where: { id },
      data,
    });
  });
}

export function deleteRoom(id) {
  return prisma.room.delete({
    where: { id },
  });
}