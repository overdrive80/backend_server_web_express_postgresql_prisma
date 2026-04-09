const jwt = require("jsonwebtoken");
const { StatusCodes: STATUS } = require("http-status-codes");

const autenticar = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(STATUS.UNAUTHORIZED).json({ error: "Token requerido" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    res.status(STATUS.UNAUTHORIZED).json({ error: "Token inválido" });
  }
};

module.exports = autenticar;
