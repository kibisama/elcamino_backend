// const { getNdcStatus} = require("./rxnav");
const cache = require("../utils/cache");
const { packageRepo } = require("../repositories");
const {
  getDrug,
  getDrugFormId,
  upsertDrug,
  upsertDrugForm,
} = require("./drug");

/**
 * @type {Record<import("../constants").PackageIdentifierType, function>}
 */
const getIdentifierKey = {
  /**
   * @param {string} value
   * @returns {string}
   */
  GTIN: (value) => `gtin:${value}`,
  /**
   * @param {string} value
   * @returns {string}
   */
  NDC10: (value) => `ndc10:${value}`,
  /**
   * @param {string} value
   * @returns {string}
   */
  NDC11: (value) => `ndc11:${value}`,
  /**
   * @param {string} value
   * @returns {string}
   */
  "UPC-A": (value) => `upca:${value}`,
  /**
   * @param {string} value
   * @returns {string}
   */
  "UPC-E": (value) => `upce:${value}`,
};

/**
 * @param {string} value
 * @param {import("../constants").PackageIdentifierType} type
 * @returns {Promise<string | null>}
 */
const getIdentifier = async (value, type) => {
  const key = getIdentifierKey[type](value);
  const cached = cache.getPackageIdentifier(key);
  if (cached !== undefined) return cached;
  const promise = (async () => {
    try {
      const { packageId } = await packageRepo.upsertIdentifier({ type, value });
      const result = packageId ? packageId.toString() : null;
      cache.setPackageIdentifier(key, result);
      return result;
    } catch (error) {
      cache.delPackageIdentifier(key);
      throw error;
    }
  })();
  cache.setPackageIdentifier(key, promise);
  return promise;
};
