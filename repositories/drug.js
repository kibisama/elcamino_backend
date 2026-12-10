const E = require("../utils/error");
const DrugForm = require("../models/drugForm");
const Drug = require("../models/drug");

/**
 * @param {DrugForm.CreateDrugFormInput} input
 * @returns {Promise<DrugForm.DrugFormLean>}
 */
exports.createDrugForm = async (input) => {
  const doc = await DrugForm.create(input);
  return doc.toObject();
};

/**
 * @param {Drug.CreateDrugInput} input
 * @returns {Promise<Drug.DrugLean>}
 */
exports.createDrug = async (input) => {
  const doc = await Drug.create(input);
  return doc.toObject();
};
