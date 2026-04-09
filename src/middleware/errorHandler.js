const { StatusCodes: STATUS } = require("http-status-codes");

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || STATUS.INTERNAL_SERVER_ERROR).json({
    error: {
      mensaje: err.message || "Error interno del servidor",
    },
  });
};

module.exports = errorHandler;
