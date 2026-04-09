const prisma = require("../config/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { StatusCodes: STATUS } = require("http-status-codes");

const JWT_SECRET = process.env.JWT_SECRET;

// POST /auth/registro
const registro = async (req, res) => {
  const { nombre, email, password } = req.body;

  if (!nombre || !email || !password) {
    return res.status(STATUS.BAD_REQUEST).json({ error: "Todos los campos son obligatorios" });
  }

  // Verificar si el email ya existe
  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente) {
    return res.status(STATUS.BAD_REQUEST).json({ error: "El email ya está registrado" });
  }

  // Hashear la contraseña
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Crear usuario
  const usuario = await prisma.usuario.create({
    data: { nombre, email, password: passwordHash },
  });

  // Generar token
  const token = jwt.sign({ id: usuario.id, email: usuario.email, rol: usuario.rol }, JWT_SECRET, {
    expiresIn: "24h",
  });

  res.status(STATUS.CREATED).json({
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    token,
  });
};

// POST /auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(STATUS.BAD_REQUEST).json({ error: "Email y contraseña son obligatorios" });
  }

  // Buscar usuario
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  if (!usuario) {
    return res.status(STATUS.UNAUTHORIZED).json({ error: "Credenciales incorrectas" });
  }

  // Verificar contraseña
  const passwordValido = await bcrypt.compare(password, usuario.password);
  if (!passwordValido) {
    return res.status(STATUS.UNAUTHORIZED).json({ error: "Credenciales incorrectas" });
  }

  // Generar token
  const token = jwt.sign({ id: usuario.id, email: usuario.email, rol: usuario.rol }, JWT_SECRET, {
    expiresIn: "24h",
  });

  res.json({
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    token,
  });
};

module.exports = { registro, login };
