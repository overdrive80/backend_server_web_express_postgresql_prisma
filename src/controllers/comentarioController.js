const prisma = require("../config/database");
const { StatusCodes: STATUS } = require("http-status-codes");

// GET /tareas/:tareaId/comentarios
const getComentarios = async (req, res) => {
  const comentarios = await prisma.comentario.findMany({
    where: { tareaId: parseInt(req.params.tareaId) },
    include: { autor: { select: { nombre: true, email: true } } },
    orderBy: { creadoEn: "desc" },
  });
  res.json(comentarios);
};

// POST /tareas/:tareaId/comentarios
const crearComentario = async (req, res) => {
  const { texto } = req.body;
  if (!texto) {
    return res.status(STATUS.BAD_REQUEST).json({ error: "El texto es obligatorio" });
  }
  const comentario = await prisma.comentario.create({
    data: {
      texto,
      tareaId: parseInt(req.params.tareaId),
      autorId: req.usuario.id,
    },
  });
  res.status(STATUS.CREATED).json(comentario);
};

// DELETE /tareas/:tareaId/comentarios/:id
const eliminarComentario = async (req, res) => {
  try {
    const comentario = await prisma.comentario.delete({
      where: { id: parseInt(req.params.id) },
    });
    res.json(comentario);
  } catch (error) {
    res.status(STATUS.NOT_FOUND).json({ error: "Comentario no encontrado" });
  }
};

module.exports = { getComentarios, crearComentario, eliminarComentario };
