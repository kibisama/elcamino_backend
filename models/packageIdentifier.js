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
      trim: true,
      /**
       * @param {string} v
       */
      validate: function (v) {
        switch (this.type) {
          case "GTIN":
            return /^\d{14}$/.test(v);
          case "NDC11":
            return /^\d{11}$/.test(v);
          case "NDC10":
            return (
              v.length === 12 &&
              /^(\d{4}-\d{4}-\d{2}|\d{5}-\d{3}-\d{2}|\d{5}-\d{4}-\d{1})$/.test(
                v,
              )
            );
          case "UPC-A":
            return /^\d{12}$/.test(v);
          case "UPC-E":
            return /^\d{8}$/.test(v);
          default:
            return false;
        }
      },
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
