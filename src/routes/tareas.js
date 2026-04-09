const express = require("express");
const router = express.Router();
const {
  getTareas,
  getTarea,
  crearTarea,
  actualizarTarea,
  eliminarTarea,
} = require("../controllers/tareasController");
const {
  getComentarios,
  crearComentario,
  eliminarComentario,
} = require("../controllers/comentarioController");

router.get("/", getTareas);
router.get("/:id", getTarea);
router.post("/", crearTarea);
router.put("/:id", actualizarTarea);
router.delete("/:id", eliminarTarea);

// Comentarios anidados en tareas
router.get("/:tareaId/comentarios", getComentarios);
router.post("/:tareaId/comentarios", crearComentario);
router.delete("/:tareaId/comentarios/:id", eliminarComentario);

module.exports = router;
