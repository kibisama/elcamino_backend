const E = require("../utils/error");
const DrugForm = require("../models/drugForm");
const Drug = require("../models/drug");

/**
 * @param {string} scdf
 * @returns {Promise<DrugForm.DrugFormLean | null>}
 */
exports.findDrugForm = async (scdf) => DrugForm.findOne({ scdf }).lean();

/**
 * @param {DrugForm.CreateDrugFormInput} input
 * @returns {Promise<DrugForm.DrugFormLean>}
 */
exports.upsertDrugForm = async (input) =>
  DrugForm.findOneAndUpdate(
    { scdf: input.scdf },
    { $setOnInsert: input },
    { upsert: true, returnDocument: "after", runValidators: true },
  );

/**
 * @param {string} rxcui
 * @returns {Promise<Drug.DrugLean | null>}
 */
exports.findDrug = async (rxcui) => Drug.findOne({ rxcui }).lean();

/**
 * @param {Drug.CreateDrugInput} input
 * @returns {Promise<Drug.DrugLean>}
 */
exports.upsertDrug = async (input) =>
  Drug.findOneAndUpdate(
    { rxcui: input.rxcui },
    { $setOnInsert: input },
    { upsert: true, returnDocument: "after", runValidators: true },
  );
