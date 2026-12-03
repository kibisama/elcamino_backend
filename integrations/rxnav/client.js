import f from "../../utils/fetch";

const baseUrl = "https://rxnav.nlm.nih.gov/REST";

export class RxNavClient {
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
   * @returns
   */
  async getNDCStatus(ndc) {
    const url = this.#buildUrl("/ndcstatus", { ndc });
    return await f(url);
  }
}

/**
 * @typedef {'ACTIVE' | 'OBSOLETE' | 'ALIEN' | 'UNKNOWN'} NdcStatusValue
 * @typedef {'YES' | 'NO'} YesNoFlag
 * @typedef {'Y' | 'N'} YNFlag
 */

/**
 * @typedef {Object} NdcSourceMappingItem
 * @property {string} ndcSource
 * @property {YesNoFlag} ndcActive
 * @property {string} [ndcRxcui]
 * @property {string} [ndcConceptName]
 * @property {string} [ndcConceptStatus]
 */

/**
 * @typedef {Object} NdcHistoryItem
 * @property {string | null} [activeRxcui]
 * @property {string} originalRxcui
 * @property {string} startDate
 * @property {string} endDate
 */

/**
 * @typedef {Object} GetNdcStatusResponse
 * @property {string} [ndc11]
 * @property {NdcStatusValue} status
 * @property {YesNoFlag} active
 * @property {YesNoFlag} rxnormNdc
 * @property {string | null} [rxcui]
 * @property {string | null} [conceptName]
 * @property {string | null} [conceptStatus]
 * @property {{ sourceName?: string[] } | null} [sourceList]
 * @property {YNFlag} [altNdc]
 * @property {string | null} [comment]
 * @property {NdcSourceMappingItem[] | null} [ndcSourceMapping]
 * @property {NdcHistoryItem[] | null} [ndcHistory]
 */

/**
 * @typedef {Object} GetNdcStatusResponse
 * @property {NdcStatusDetail} ndcStatus
 */
