const E = require("../utils/error");
const Item = require("../models/item");
const InventoryEvent = require("../models/inventoryEvent");
const { runInTransaction } = require("../utils/db");

/**
 * @param {import("../services/item").DataMatrixWithDate} dm
 * @returns {Promise<{ item: Item.ItemLean, event: InventoryEvent.InventoryEventLean }>}
 */
exports.fillItem = async (dm) =>
  runInTransaction(async (session) => {
    const item = await Item.findOneAndUpdate(
      { gtin: dm.gtin, sn: dm.sn },
      { $setOnInsert: dm },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        session,
      },
    ).lean();
    const event = await InventoryEvent.findOneAndUpdate(
      { itemId: item._id, eventType: "FILLED" },
      { $setOnInsert: { itemId: item._id, eventType: "FILLED" } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        session,
      },
    ).lean();
    return { item, event };
  });
