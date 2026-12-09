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
   * @returns {Promise<NdcPropertiesResponse>}
   */
  async getNdcProperties(ndc) {
    const url = this.#buildUrl("/ndcproperties", {
      id: ndc,
      ndcstatus: "ALL",
    });
    const /** @type {Partial<NdcPropertiesResponse>} */ json = await f(url);
    const { ndcPropertyList } = json;
    if (!ndcPropertyList) throw E.integrationNoResults();
    const { ndcProperty } = ndcPropertyList;
    if (!Array.isArray(ndcProperty)) throw E.integrationMismatch();
    const filter = ndcProperty.filter((p) => p.ndcItem === ndc);
    if (!filter.length) throw E.integrationMismatch();
    return { ndcPropertyList: { ndcProperty: filter } };
  }

  /**
   * @param {string} rxcui
   * @returns {Promise<RxcuiHistoryStatusResponse>}
   */
  async getRxcuiHistoryStatus(rxcui) {
    const url = this.#buildUrl(`/rxcui/${rxcui}/historystatus`);
    const /** @type {RxcuiHistoryStatusResponse} */ json = await f(url);
    if (json.rxcuiStatusHistory?.attributes?.rxcui !== rxcui)
      throw E.integrationMismatch();
    if (json.rxcuiStatusHistory.metaData?.status === "UNKNOWN")
      throw E.integrationNoResults();
    return json;
  }

  /**
   * @param {string} rxcui
   * @returns {Promise<RelatedByTypeResponse>}
   */
  async getRelatedByType(rxcui) {
    const url = this.#buildUrl(`/rxcui/${rxcui}/related`, {
      tty: "SBD+SCD+BPCK+GPCK+SCDF",
    });
    const /** @type {RelatedByTypeResponse} */ json = await f(url);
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
 * @typedef {"Active" | "Obsolete" | "Remapped" | "Quantified" | "NotCurrent" | "UNKNOWN"} RxcuiHistoryStatusType
 */

/**
 * @typedef {Object} RxcuiHistoryMetaData
 * @property {RxcuiHistoryStatusType} status
 * @property {string} source
 * @property {string} releaseStartDate
 * @property {string} releaseEndDate
 * @property {YesNoFlag} isCurrent
 * @property {string} activeStartDate
 * @property {string} activeEndDate
 * @property {string} remappedDate
 */

/**
 * @typedef {Object} RxcuiHistoryAttributes
 * @property {string} rxcui
 * @property {string} name
 * @property {string} tty
 * @property {YesNoFlag} isMultipleIngredient
 * @property {YesNoFlag} isBranded
 */

/**
 * @typedef {Object} IngredientAndStrength
 * @property {string} baseRxcui
 * @property {string} baseName
 * @property {string} bossRxcui
 * @property {string} bossName
 * @property {string} activeIngredientRxcui
 * @property {string} activeIngredientName
 * @property {string} moietyRxcui
 * @property {string} moietyName
 * @property {string} numeratorValue
 * @property {string} numeratorUnit
 * @property {string} denominatorValue
 * @property {string} denominatorUnit
 */

/**
 * @typedef {Object} DoseFormConcept
 * @property {string} doseFormRxcui
 * @property {string} doseFormName
 */

/**
 * @typedef {Object} DoseFormGroupConcept
 * @property {string} doseFormGroupRxcui
 * @property {string} doseFormGroupName
 */

/**
 * @typedef {Object} DefinitionalFeatures
 * @property {IngredientAndStrength[]} [ingredientAndStrength]
 * @property {string} [quantityFactor]
 * @property {string} [quantityFactorValue]
 * @property {string} [quantityFactorUnit]
 * @property {string} [qualitativeDistinction]
 * @property {DoseFormConcept[]} [doseFormConcept]
 * @property {DoseFormGroupConcept[]} [doseFormGroupConcept]
 */

/**
 * @typedef {Object} PackConcept
 * @property {string} packRxcui
 * @property {string} packName
 * @property {string} packNumber
 */

/**
 * @typedef {Object} PackInfo
 * @property {string} [packAlias]
 * @property {PackConcept[]} [packConcept]
 */

/**
 * @typedef {Object} IngredientConcept
 * @property {string} ingredientRxcui
 * @property {string} ingredientName
 */

/**
 * @typedef {Object} QuantifiedConcept
 * @property {string} quantifiedRxcui
 * @property {string} quantifiedName
 * @property {string} quantifiedTTY
 * @property {YesNoFlag} quantifiedActive
 */

/**
 * @typedef {Object} RemappedConcept
 * @property {string} remappedRxCui
 * @property {string} remappedName
 * @property {string} remappedTTY
 * @property {YesNoFlag} remappedActive
 */

/**
 * @typedef {Object} ScdConcept
 * @property {string} scdConceptRxcui
 * @property {string} scdConceptName
 */

/**
 * @typedef {Object} QdFreeConcept
 * @property {string} qdFreeRxcui
 * @property {string} qdFreeName
 */

/**
 * @typedef {Object} DerivedConcepts
 * @property {IngredientConcept[]} [ingredientConcept]
 * @property {QuantifiedConcept[]} [quantifiedConcept]
 * @property {RemappedConcept[]} [remappedConcept]
 * @property {ScdConcept} [scdConcept]
 * @property {QdFreeConcept} [qdFreeConcept]
 */

/**
 * @typedef {Object} RxcuiStatusHistory
 * @property {RxcuiHistoryMetaData} metaData
 * @property {RxcuiHistoryAttributes} attributes
 * @property {DefinitionalFeatures} definitionalFeatures
 * @property {PackInfo} pack
 * @property {DerivedConcepts} derivedConcepts
 */

/**
 * @typedef {Object} ConceptProperty
 * @property {string} rxcui
 * @property {string} name
 * @property {string} synonym
 * @property {ConceptGroupTTY} tty
 * @property {string} language
 * @property {YNFlag} suppress
 * @property {""} umlscui
 * @property {string} [psn]
 */

/**
 * @typedef {"SBD" | "SCD" | "BPCK" | "GPCK" | "SCDF"} ConceptGroupTTY
 *
 * @typedef {Object} ConceptGroup
 * @property {ConceptGroupTTY} tty
 * @property {ConceptProperty[]} [conceptProperties]
 */

/**
 * @typedef {Object} RelatedGroup
 * @property {null} rxcui
 * @property {ConceptGroup[]} conceptGroup
 */

/**
 * @typedef {Object} NdcStatusResponse
 * @property {NdcStatus} ndcStatus
 *
 * @typedef {Object} NdcPropertiesResponse
 * @property {NdcPropertyList} ndcPropertyList
 *
 * @typedef {Object} RxcuiHistoryStatusResponse
 * @property {RxcuiStatusHistory} rxcuiStatusHistory
 *
 * @typedef {Object} RelatedByTypeResponse
 * @property {RelatedGroup} relatedGroup
 */
