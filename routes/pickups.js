const router = require("express").Router();
const pickup = require("../controllers/pickup");
const { validate, postPickupSchema } = require("../zod");

router.post("/", validate(postPickupSchema), pickup.post);
router.get("/search", pickup.search);
router.get("/rxInfo/:rxNumbers", pickup.getPickupRxInfos);
router.get("/:id/:rxNumber", pickup.pdfReport);

module.exports = router;
