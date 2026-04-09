const prisma = require("../config/database");
const { StatusCodes: STATUS } = require("http-status-codes");

// GET /tareas
const getTareas = async (req, res) => {
  const { proyectoId, estado, prioridad } = req.query;
  const filtro = {};
  if (proyectoId) filtro.proyectoId = parseInt(proyectoId);
  if (estado) filtro.estado = estado;
  if (prioridad) filtro.prioridad = prioridad;

  const tareas = await prisma.tarea.findMany({
    where: filtro,
    include: {
      proyecto: { select: { nombre: true } },
      asignadoA: { select: { nombre: true, email: true } },
    },
    orderBy: { creadoEn: "desc" },
  });
  res.json(tareas);
};

// GET /tareas/:id
const getTarea = async (req, res) => {
  const tarea = await prisma.tarea.findUnique({
    where: { id: parseInt(req.params.id) },
    include: {
      proyecto: { select: { nombre: true } },
      asignadoA: { select: { nombre: true, email: true } },
      comentarios: {
        include: { autor: { select: { nombre: true } } },
        orderBy: { creadoEn: "desc" },
      },
    },
  });
  if (!tarea) {
    return res.status(STATUS.NOT_FOUND).json({ error: "Tarea no encontrada" });
  }
  res.json(tarea);
};

// POST /tareas
const crearTarea = async (req, res) => {
  const { titulo, descripcion, estado, prioridad, proyectoId, asignadoId, fechaLimite } = req.body;
  if (!titulo || !proyectoId) {
    return res.status(STATUS.BAD_REQUEST).json({ error: "Titulo y proyectoId son obligatorios" });
  }
  const tarea = await prisma.tarea.create({
    data: {
      titulo,
      descripcion: descripcion ?? null,
      estado: estado ?? "pendiente",
      prioridad: prioridad ?? "media",
      proyectoId: parseInt(proyectoId),
      asignadoId: asignadoId ? parseInt(asignadoId) : null,
      fechaLimite: fechaLimite ? new Date(fechaLimite) : null,
    },
  });
  res.status(STATUS.CREATED).json(tarea);
};

// PUT /tareas/:id
const actualizarTarea = async (req, res) => {
  const { titulo, descripcion, estado, prioridad, asignadoId, fechaLimite } = req.body;
  try {
    const tarea = await prisma.tarea.update({
      where: { id: parseInt(req.params.id) },
      data: {
        titulo: titulo ?? undefined,
        descripcion: descripcion ?? undefined,
        estado: estado ?? undefined,
        prioridad: prioridad ?? undefined,
        asignadoId: asignadoId !== undefined ? parseInt(asignadoId) : undefined,
        fechaLimite: fechaLimite !== undefined ? new Date(fechaLimite) : undefined,
      },
    });
    res.json(tarea);
  } catch (error) {
    res.status(STATUS.NOT_FOUND).json({ error: "Tarea no encontrada" });
  }
};

// DELETE /tareas/:id
const eliminarTarea = async (req, res) => {
  try {
    const tarea = await prisma.tarea.delete({
      where: { id: parseInt(req.params.id) },
    });
    res.json(tarea);
  } catch (error) {
    res.status(STATUS.NOT_FOUND).json({ error: "Tarea no encontrada" });
  }
};

module.exports = { getTareas, getTarea, crearTarea, actualizarTarea, eliminarTarea };
