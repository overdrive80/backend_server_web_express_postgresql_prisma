const express = require("express");
const router = express.Router();
const {
  getProyectos,
  getProyecto,
  crearProyecto,
  actualizarProyecto,
  eliminarProyecto,
} = require("../controllers/proyectoController");

router.get("/", getProyectos);
router.get("/:id", getProyecto);
router.post("/", crearProyecto);
router.put("/:id", actualizarProyecto);
router.delete("/:id", eliminarProyecto);

module.exports = router;
