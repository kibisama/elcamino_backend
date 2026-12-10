const mongoose = require("mongoose");

const drugFormSchema = new mongoose.Schema(
  {
    scdf: { type: String, unique: true, required: true },
    name: { type: String, required: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Drug Form", drugFormSchema);

/**
 * @typedef {InferSchemaType<typeof drugFormSchema>} DrugFormSchema
 * @typedef {CreateInput<DrugFormSchema>} CreateDrugFormInput
 * @typedef {InferLeanWithVersion<typeof drugFormSchema>} DrugFormLean
 */
