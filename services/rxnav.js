const E = require("../utils/error");
const logger = require("../config/logger");
const client = require("../integrations/rxnav");
const { extractNdcCandidatesFromGtin, validateDrugGtin } = require("../utils");

/**
 * @param {string} gtin
 * @returns {Promise<{ ndc11: string, rxcui: string, status: client.NdcStatus["status"] }>}
 */
exports.getNdcStatus = async (gtin) => {
  try {
    validateDrugGtin(gtin);
    const candidates = extractNdcCandidatesFromGtin(gtin);
    const responses = await Promise.all(
      candidates.map((ndc) => client.getNdcStatus(ndc)),
    );
    /** @type {client.NdcStatusResponse | undefined} */
    let result;
    for (let i = 0; i < responses.length; i++) {
      const response = responses[i];
      if (response.ndcStatus.status !== "UNKNOWN") {
        if (result) throw E.multipleNdcs();
        result = response;
      }
    }
    if (!result) throw E.ndcNotFound();
    const { ndc11, rxcui, status, conceptStatus } = result.ndcStatus;
    if (!(ndc11 && rxcui && status)) throw E.integrationMismatch();
    return { ndc11, rxcui, status };
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * @param {string} ndc
 * @param {string} rxcui
 * @returns {}
 */
exports.getNdcProperties = async (ndc, rxcui) => {
  try {
    const response = await client.getNdcProperties(ndc);
    // response.ndcPropertyList.ndcProperty;
    return;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 *
 */
