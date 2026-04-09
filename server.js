require("dotenv").config(); // Tiene que ser la primera linea antes de cualquier require
const app = require("./src/app"); // importamos el modulo de Express
const { port } = require("./src/config/env"); // Las variables de entorno las declaramos en un modulo aparte

app.listen(port, () => {
  console.log(`API en http://localhost:${port}`);
});
