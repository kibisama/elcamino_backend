/**
 * @type {Object<string, number>}
 */
const STATUS_CODE_MAP = {
  11000: 409,

  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,

  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
};

/**
 * @type {Object<string, string>}
 */
const ERROR_MESSAGE_MAP = {};

/**
 * @type {import("express").ErrorRequestHandler}
 */
module.exports = (error, req, res, next) => {
  // DEV
  console.error(error);
  //
  const { code, message } = error;
  let statusCode = STATUS_CODE_MAP[code];
  return res.status(statusCode ?? 500).json({ code, message });
};
