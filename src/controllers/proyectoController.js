const prisma = require("../config/database");
const { StatusCodes: STATUS } = require("http-status-codes");

// GET /proyectos
const getProyectos = async (req, res) => {
  const proyectos = await prisma.proyecto.findMany({
    where: { creadorId: req.usuario.id },
    include: { tareas: true },
  });
  res.json(proyectos);
};

// GET /proyectos/:id
const getProyecto = async (req, res) => {
  const proyecto = await prisma.proyecto.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { tareas: true, creador: { select: { nombre: true, email: true } } },
  });
  if (!proyecto) {
    return res.status(STATUS.NOT_FOUND).json({ error: "Proyecto no encontrado" });
  }
  res.json(proyecto);
};

// POST /proyectos
const crearProyecto = async (req, res) => {
  const { nombre, descripcion } = req.body;
  if (!nombre) {
    return res.status(STATUS.BAD_REQUEST).json({ error: "El nombre es obligatorio" });
  }
  const proyecto = await prisma.proyecto.create({
    data: {
      nombre,
      descripcion: descripcion ?? null,
      creadorId: req.usuario.id,
    },
  });
  res.status(STATUS.CREATED).json(proyecto);
};

// PUT /proyectos/:id
const actualizarProyecto = async (req, res) => {
  const { nombre, descripcion } = req.body;
  try {
    const proyecto = await prisma.proyecto.update({
      where: { id: parseInt(req.params.id) },
      data: {
        nombre: nombre ?? undefined,
        descripcion: descripcion ?? undefined,
      },
    });
    res.json(proyecto);
  } catch (error) {
    res.status(STATUS.NOT_FOUND).json({ error: "Proyecto no encontrado" });
  }
};

// DELETE /proyectos/:id
const eliminarProyecto = async (req, res) => {
  try {
    const proyecto = await prisma.proyecto.delete({
      where: { id: parseInt(req.params.id) },
    });
    res.json(proyecto);
  } catch (error) {
    res.status(STATUS.NOT_FOUND).json({ error: "Proyecto no encontrado" });
  }
};

module.exports = { getProyectos, getProyecto, crearProyecto, actualizarProyecto, eliminarProyecto };
