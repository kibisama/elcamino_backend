const pickup = require("../services/pickup");

/**
 * @type {RequestHandler}
 */
exports.post = async (req, res) => {
  await pickup.createPickup(req.body);
  return res.sendStatus(204);
};

/**
 * @type {RequestHandler}
 */
exports.getPickupRxInfos = async (req, res) => {
  const { rxNumbers } = req.params;
  // @ts-ignore
  return res.json(await pickup.findByRxNumbers(rxNumbers.split("+")));
};

/**
 * @type {RequestHandler}
 */
exports.search = async (req, res) => {
  const { rxNumber, patientId } = req.query;
  // @ts-ignore
  return res.json(await pickup.search(rxNumber, patientId));
};

/**
 * @type {RequestHandler}
 */
exports.pdfReport = async (req, res, next) => {
  const { id, rxNumber } = req.params;
  // @ts-ignore
  const pdf = await pickup.pdfReport(id, rxNumber);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="pickup_${id}_${rxNumber}.pdf"`,
  );
  pdf.on("error", (error) => next(error));
  pdf.pipe(res);
};
