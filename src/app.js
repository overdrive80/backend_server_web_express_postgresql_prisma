const express = require("express");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const tareasRoutes = require("./routes/tareas");
const proyectoRoutes = require("./routes/proyectos");
const authRoutes = require("./routes/auth");
const autenticar = require("./middleware/autenticar");

const app = express();

app.use(express.json());
app.use(logger);
//app.use("/tareas", tareasRoutes);
app.use("/tareas", autenticar, tareasRoutes); // Express ejecuta los middlewares de izquierda a derecha
app.use("/proyectos", autenticar, proyectoRoutes);
app.use("/auth", authRoutes);

app.use(errorHandler);

module.exports = app;
