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
exports.searchRxs = async (req, res) => {
  const { patientId, d } = req.query;
  //@ts-ignore
  return res.json(await dRx.searchRxs(patientId, d ? Number(d) : undefined));
};

// /**
//  * @type {RequestHandler}
//  */
// exports.findRxsByRxNumber = async (req, res) =>
//   //@ts-ignore
//   res.json(await dRx.findRxsByRxNumbers(req.params.rxNumber));
