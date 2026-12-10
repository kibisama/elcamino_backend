const cache = require("../utils/cache");
const { drugRepo } = require("../repositories");

/**
 * @param {string} scdf
 * @returns {Promise<string | null>}
 */
const getDrugFormId = async (scdf) => {
  const cached = cache.getDrugFormId(scdf);
  if (cached !== undefined) return cached;
  const drugForm = await drugRepo.findDrugForm(scdf);
  const id = drugForm ? drugForm._id.toString() : null;
  cache.setDrugFormId(scdf, id);
  return id;
};
exports.getDrugFormId = getDrugFormId;

/**
 * @param {import("../models/drugForm").CreateDrugFormInput} input
 * @returns {Promise<string>}
 */
exports.upsertDrugForm = async (input) => {
  const { scdf } = input;
  const drugFormId = await getDrugFormId(scdf);
  if (drugFormId) return drugFormId;
  const promise = (async () => {
    try {
      const { _id } = await drugRepo.upsertDrugForm(input);
      const id = _id.toString();
      cache.setDrugFormId(scdf, id);
      return id;
    } catch (error) {
      cache.delDrugFormId(scdf);
      throw error;
    }
  })();
  cache.setDrugFormId(scdf, promise);
  return promise;
};

/**
 * @param {string} rxcui
 * @returns {Promise<import("../models/drug").DrugLean | null>}
 */
const getDrug = async (rxcui) => {
  const cached = cache.getDrug(rxcui);
  if (cached !== undefined) return cached;
  const drug = await drugRepo.findDrug(rxcui);
  cache.setDrug(rxcui, drug);
  return drug;
};

exports.getDrug = getDrug;

/**
 * @param {import("../models/drug").CreateDrugInput} input
 * @returns {Promise<import("../models/drug").DrugLean>}
 */
exports.upsertDrug = async (input) => {
  const { rxcui } = input;
  const drug = await getDrug(rxcui);
  if (drug) return drug;
  const promise = (async () => {
    try {
      const newDrug = await drugRepo.upsertDrug(input);
      cache.setDrug(rxcui, newDrug);
      return newDrug;
    } catch (error) {
      cache.delDrug(rxcui);
      throw error;
    }
  })();
  cache.setDrug(rxcui, promise);
  return promise;
};
