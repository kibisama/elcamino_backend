const mongoose = require("mongoose");
const { PACKAGE_IDENTIFIER_TYPES } = require("../constants");

const packageIdentifierSchema = new mongoose.Schema(
  {
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      index: true,
    },

    type: {
      type: String,
      enum: PACKAGE_IDENTIFIER_TYPES,
      required: true,
    },

    value: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

packageIdentifierSchema.index({ type: 1, value: 1 }, { unique: true });
packageIdentifierSchema.index(
  { packageId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: {
      packageId: { $type: "objectId" },
    },
  },
);

module.exports = mongoose.model("Package Identifier", packageIdentifierSchema);

/**
 * @typedef {InferSchemaType<typeof packageIdentifierSchema>} PackageIdentifierSchema
 * @typedef {CreateInput<PackageIdentifierSchema>} CreatePackageIdentifierInput
 * @typedef {InferLeanWithVersion<typeof packageIdentifierSchema>} PackageIdentifierLean
 */
