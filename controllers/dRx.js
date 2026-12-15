const dRx = require("../services/dRx");

/**
 * @type {RequestHandler}
 */
exports.searchPatients = async (req, res) =>
  //@ts-ignore
  res.json(await dRx.searchPatients(req.query.q));

/**
 * @type {RequestHandler}
 */
exports.searchRxs = async (req, res) =>
  //@ts-ignore
  res.json(await dRx.searchRxs(req.query.patientId, req.query.d));

/**
 * @type {RequestHandler}
 */
exports.findRxByRxNumber = async (req, res) =>
  //@ts-ignore
  res.json(await dRx.findRxByRxNumber(req.params.rxNumber));
