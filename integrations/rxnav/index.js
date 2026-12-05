const f = require("../../utils/fetch");
const E = require("../../utils/error");

const baseUrl = "https://rxnav.nlm.nih.gov/REST";

class RxNavClient {
  constructor() {
    this.baseUrl = baseUrl;
  }

  /**
   * @param {string} path
   * @param {Record<string, string>} queryParams
   * @returns {string}
   */
  #buildUrl(path, queryParams = {}) {
    const url = new URL(`${this.baseUrl}${path}.json`);
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
    return url.toString();
  }

  /**
   * @param {string} ndc
   * @returns {Promise<NdcStatusResponse>}
   */
  async getNdcStatus(ndc) {
    const url = this.#buildUrl("/ndcstatus", { ndc });
    const /** @type {NdcStatusResponse} */ json = await f(url);
    if (json.ndcStatus.ndc11 !== ndc) throw E.integrationMismatch();
    return json;
  }
  /**
   * @param {string} ndc
   * @param {string} rxcui
   * @param {NdcStatus["status"]} ndcStatus
   * @returns {Promise<NdcProperty>}
   */
  async getNdcProperties(ndc, rxcui, ndcStatus) {
    const url = this.#buildUrl("/ndcproperties", {
      id: ndc,
      ndcstatus: ndcStatus === "ACTIVE" ? "active" : "ALL",
    });
    const /** @type {NdcPropertiesResponse} */ json = await f(url);
    if (!json.ndcPropertyList) throw E.integrationNoResults();
    // if (!json.ndcPropertyList.ndcProperty.some((v) => v.ndcItem === ndc))
    //   throw E.integrationMismatch();
    return json;
  }
}

module.exports = new RxNavClient();

/**
 * @typedef {"YES" | "NO" | ""} YesNoFlag
 * @typedef {"Y" | "N" | ""} YNFlag
 */

/**
 * @typedef {Object} NdcSourceMapping
 * @property {string} ndcSource
 * @property {YesNoFlag} ndcActive
 * @property {string} ndcRxcui
 * @property {string} ndcConceptName
 * @property {string} ndcConceptStatus
 */

/**
 * @typedef {Object} NdcHistory
 * @property {string} activeRxcui
 * @property {string} originalRxcui
 * @property {string} startDate
 * @property {string} endDate
 */

/**
 * @typedef {Object} NdcStatus
 * @property {string} ndc11
 * @property {"ACTIVE" | "OBSOLETE" | "ALIEN" | "UNKNOWN"} status
 * @property {YesNoFlag} active
 * @property {YesNoFlag} rxnormNdc
 * @property {string} rxcui
 * @property {string} conceptName
 * @property {string} conceptStatus
 * @property {{ sourceName?: string[] }} sourceList
 * @property {YNFlag} altNdc
 * @property {string | null} comment
 * @property {NdcSourceMapping[]} [ndcSourceMapping]
 * @property {NdcHistory[]} [ndcHistory]
 */

/**
 * @typedef {"AMBIGUITY_FLAG" |
 *   "ANADA" |
 *   "ANDA" |
 *   "BLA" |
 *   "COATING" |
 *   "COLOR" |
 *   "COLORTEXT" |
 *   "CONDITIONAL_NADA" |
 *   "DCSA" |
 *   "EXEMPT_DEVICE" |
 *   "IMPRINT_CODE" |
 *   "LABELER" |
 *   "LABEL_TYPE" |
 *   "LEGALLY_MARKETED_UNAPPROVED_NEW_ANIMAL_DRUGS_FOR_MINOR_SPECIES" |
 *   "MARKETING_CATEGORY" |
 *   "MARKETING_EFFECTIVE_TIME_HIGH" |
 *   "MARKETING_EFFECTIVE_TIME_LOW" |
 *   "MARKETING_STATUS" |
 *   "NADA" |
 *   "NDA" |
 *   "NDA_AUTHORIZED_GENERIC" |
 *   "NHRIC" |
 *   "OTC_MONOGRAPH_FINAL" |
 *   "OTC_MONOGRAPH_NOT_FINAL" |
 *   "PREMARKET_APPLICATION" |
 *   "PREMARKET_NOTIFICATION" |
 *   "SCORE" |
 *   "SHAPE" |
 *   "SHAPETEXT" |
 *   "SIZE" |
 *   "SYMBOL" |
 *   "UNAPPROVED_DRUG_OTHER" |
 *   "UNAPPROVED_HOMEOPATHIC" |
 *   "UNAPPROVED_MEDICAL_GAS"} NdcPropertyName
 * @typedef {Object} PropertyConcept
 * @property {NdcPropertyName} propName
 * @property {string} propValue
 */

/**
 * @typedef {Object} NdcProperty
 * @property {string} ndcItem
 * @property {string} ndc9
 * @property {string} ndc10
 * @property {string} rxcui
 * @property {string} splSetIdItem
 * @property {{ packaging?: string[] }} [packagingList]
 * @property {{ propertyConcept?: PropertyConcept[] }} [propertyConceptList]
 * @property {"FDA" | "MTHSPL" | "Hybrid" | "RXNORM"} source
 */

/**
 * @typedef {Object} NdcPropertyList
 * @property {NdcProperty[]} ndcProperty
 */

/**
 * @typedef {Object} NdcStatusResponse
 * @property {NdcStatus} ndcStatus
 *
 * @typedef {Object} NdcPropertiesResponse
 * @property {NdcPropertyList} [ndcPropertyList]
 */
