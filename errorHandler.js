export function errorHandler(error, req, res, next) {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  // Ошибка уникальности данных
  if (error.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "Запись с такими уникальными данными уже существует",
    });
  }

  // Запись не найдена
  if (error.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Запись не найдена",
    });
  }

  // Нарушение связей между таблицами
  if (error.code === "P2003" || error.code === "P2014") {
    return res.status(409).json({
      success: false,
      message: "Невозможно выполнить операцию: существуют связанные записи",
    });
  }

  // Ошибки бизнес-логики
  if (error.status && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  // Остальные ошибки
  return res.status(500).json({
    success: false,
    message: "Внутренняя ошибка сервера",
  });
}
