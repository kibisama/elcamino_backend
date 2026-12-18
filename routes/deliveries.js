const router = require("express").Router();
const delivery = require("../controllers/delivery");
const {
  validate,
  createDeliveryLogSchema,
  cancelDeliverySchema,
  setDeliveriesSchema,
} = require("../zod");

router.post("/qr/:invoiceCode", delivery.upsertRxWithQr);
router.patch(
  "/cancel/:id",
  validate(cancelDeliverySchema),
  delivery.cancelDelivery,
);
router.patch(
  "/return/:id",
  validate(cancelDeliverySchema),
  delivery.returnDelivery,
);
router.get("/logs", delivery.searchLogs);
router.get("/logs/:id", delivery.getLogItems);

router.post(
  "/logs/:invoiceCode",
  validate(createDeliveryLogSchema),
  delivery.createLog,
);
router.get("/:invoiceCode", delivery.getItemsOnStage);
router.post(
  "/:invoiceCode",
  validate(setDeliveriesSchema),
  delivery.setDeliveries,
);

module.exports = router;
