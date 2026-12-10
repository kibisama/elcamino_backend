const mongoose = require("mongoose");
const { DRUG_TTY } = require("../constants");

const drugSchema = new mongoose.Schema(
  {
    drugFormId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Drug Form",
      required: true,
      index: true,
    },
    rxcui: { type: String, unique: true, required: true },
    tty: {
      type: String,
      enum: DRUG_TTY,
      required: true,
    },
    name: { type: String, required: true },
    generic: {
      type: String,
      default: null,
      /**
       * @param {*} v
       */
      validator: function (v) {
        return (this.tty === "SCD" || this.tty === "GPCK") && v === null;
      },
    },
  },
  { timestamps: true },
);

drugSchema.virtual("isBrand").get(function () {
  return this.tty === "SBD" || this.tty === "BPCK";
});

module.exports = mongoose.model("Drug", drugSchema);

/**
 * @typedef {InferSchemaType<typeof drugSchema>} DrugSchema
 * @typedef {CreateInput<DrugSchema>} CreateDrugInput
 * @typedef {InferLeanWithVersion<typeof drugSchema>} DrugLean
 */
