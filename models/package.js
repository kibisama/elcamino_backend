const mongoose = require("mongoose");

const packageSchema = new mongoose.Schema(
  {
    drugId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Drug",
      index: true,
    },
    rxcui: String,
    labeler: String,
    label_type: String,
    packagingList: [String],
    dcsa: String,

    name: String,
    labelerName: String,
    size: String,
    unit: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Package", packageSchema);

/**
 * @typedef {InferSchemaType<typeof packageSchema>} PackageSchema
 * @typedef {InferLeanWithVersion<typeof packageSchema>} PackageLean
 */
