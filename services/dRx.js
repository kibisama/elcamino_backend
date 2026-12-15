const E = require("../utils/error");
const { dRxRepo } = require("../repositories");

/**
 * @typedef {import("../models/dRxPatient").DRxPatientLean} DRxPatientLean
 * @typedef {import("../models/dRxPlan").DRxPlanLean} DRxPlanLean
 * @typedef {import("../models/dRxRx").DRxRxLean} DRxRxLean
 * @typedef {import("../models/dRxRx").DRxDto} DRxDto
 * @typedef {Object} ParataBridgePatientData
 * @property {string} patientID
 * @property {string} patientFirstName
 * @property {string} patientLastName
 * @property {string} patientDOB
 * @property {string} patientStreet
 * @property {string} patientCity
 * @property {string} patientState
 * @property {string} patientZip
 * @property {string} patientPhone
 * @typedef {Object} ParataBridgeData
 * @property {string} rxID
 * @property {string} rxNumber
 * @property {string} rxDate
 * @property {string} sig
 * @property {string} refills
 * @property {string} rxQty
 * @property {string} daysSupply
 * @property {import("../constants").DRX_RX_STATUSFIN[number]} rxStatusFin
 * @property {ParataBridgePatientData} patient
 * @property {string} doctorName
 * @property {string} doctorDEA
 * @property {string} drugName
 * @property {string} drugNDC
 * @typedef {Object} PatientOption
 * @property {string} id
 * @property {string} fullName
 * @property {string} [dob]
 * @typedef {Object} RxItem
 * @property {string} id
 * @property {string} rxID
 * @property {string} rxNumber
 * @property {Date} rxDate
 * @property {string} refills
 * @property {string} rxQty
 * @property {string} daysSupply
 * @property {string} rxStatusFin
 * @property {string} doctorName
 * @property {string} drugName
 * @property {string} patient
 */

// prettier-ignore
const PATIENT_FIELDS = /** @type {const} */ ([
  "patientFirstName", "patientLastName", "patientDOB", "patientSex",
  "patientStreet", "patientCity", "patientState", "patientZip",
  "patientPhone", "patientSSN", "patNotes"
]);
const PLAN_FIELDS = /** @type {const} */ (["planName", "ansiBin", "pcn"]);

/**
 * @param {DRxPatientLean} patient
 * @returns {PatientOption}
 */
const toPatientOption = (patient) => ({
  id: patient._id.toString(),
  fullName: `${patient.patientLastName},${patient.patientFirstName}`,
  dob: patient.patientDOB || "unknown",
});

/**
 * @param {DRxRxLean} dRx
 * @param {string} patient
 * @returns {RxItem}
 */
const toRxItem = (dRx, patient) => ({
  id: dRx._id.toString(),
  rxID: dRx.rxID,
  rxNumber: dRx.rxNumber,
  rxDate: dRx.rxDate,
  refills: dRx.refills ?? "",
  rxQty: dRx.rxQty ?? "",
  daysSupply: dRx.daysSupply ?? "",
  rxStatusFin: dRx.rxStatusFin ?? "",
  doctorName: dRx.doctorName ?? "",
  drugName: dRx.drugName ?? "",
  patient,
});

/**
 * @param {readonly string[]} keys
 * @param {*} original
 * @param {*} target
 * @returns {boolean}
 */
const _isEqual = (keys, original, target) => {
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (target[key] === undefined) continue;
    if (original[key] && target[key] !== original[key]) return false;
  }
  return true;
};

/**
 * @param {DRxDto} dto
 */
const validateDto = (dto) => {
  switch (true) {
    case !dto.patientID:
    case dto.deliveryStation && !(dto.deliveryDate instanceof Date):
      throw E.invalidParam();
  }
};

/**
 * @param {DRxDto} dto
 * @returns {Partial<import("../models/dRxPatient").DRxPatientSchema>}
 */
const dtoToPatient = (dto) => {
  /** @type {Record<string, *>} */
  const patient = { patientID: dto.patientID };
  PATIENT_FIELDS.forEach(
    (field) => dto[field] && (patient[field] = dto[field]),
  );
  return patient;
};

/**
 * @param {DRxDto} dto
 * @returns {Partial<import("../models/dRxPlan").DRxPlanSchema>}
 */
const dtoToPlan = (dto) => {
  /** @type {Record<string, *>} */
  const plan = { planID: dto.planID };
  PLAN_FIELDS.forEach((field) => dto[field] && (plan[field] = dto[field]));
  return plan;
};

/**
 * @param {DRxDto} dto
 * @returns {Promise<DRxRxLean>}
 */
const upsertRx = async (dto) => {
  validateDto(dto);

  const { patientID, planID } = dto;
  /** @type {Promise<*>[]} */
  const promises = [dRxRepo.findPatientByPatientID(patientID)];
  planID && promises.push(dRxRepo.findPlanByPlanID(planID));

  const [exPatient, exPlan] = await Promise.all(promises);
  let patient, plan;
  if (exPatient && _isEqual(PATIENT_FIELDS, exPatient, dto)) {
    patient = exPatient._id;
  } else {
    patient = dtoToPatient(dto);
  }
  if (exPlan && _isEqual(PLAN_FIELDS, exPlan, dto)) {
    plan = exPlan._id;
  } else if (planID) {
    plan = dtoToPlan(dto);
  }
  return dRxRepo.upsertRx(dto, patient, plan);
};
exports.upsertRx = upsertRx;

/**
 * @param {ParataBridgeData} payload
 * @returns {Promise<DRxRxLean>}
 */
exports.upsertRxWithParata = async (payload) => {
  const { patient, ..._payload } = payload;
  return upsertRx(Object.assign(_payload, patient));
};

/**
 * @param {string} query
 * @returns {Promise<PatientOption[]>}
 */
exports.searchPatients = async (query) => {
  const [last, first] = query.split(",").map((v) => v.trim());
  if (!(last || first)) throw E.badRequest();
  const patients = await dRxRepo.searchPatient(last, first);
  return patients.map((patient) => toPatientOption(patient));
};

/**
 * @param {string} [patientId]
 * @param {number} [withinRxDate]
 * @returns {Promise<RxItem[]>}
 */
exports.searchRxs = async (patientId, withinRxDate) => {
  const rxs = await dRxRepo.searchRxs(patientId, {
    withinRxDate: withinRxDate ?? (patientId ? undefined : 0),
  });
  /** @type {Record<string, string>} */
  const patientMap = {};
  if (rxs.length) {
    if (patientId) {
      const patient = await dRxRepo.findPatientById(patientId);
      patientMap[patientId] =
        `${patient.patientLastName}, ${patient.patientFirstName}`;
    } else {
      const patientSet = new Set();
      rxs.forEach((rx) => patientSet.add(rx.patient.toString()));
      const patients = await dRxRepo.findPatientsByIds([...patientSet]);
      patients.forEach(
        (patient) =>
          (patientMap[patient._id.toString()] =
            `${patient.patientLastName}, ${patient.patientFirstName}`),
      );
    }
  }
  return rxs.map((rx) => toRxItem(rx, patientMap[rx.patient.toString()]));
};

/**
 * @param {string} rxNumber
 * @returns {Promise<Omit<DRxRxLean, "patient" | "plan"> & { patient: DRxPatientLean, plan?: DRxPlanLean }>}
 */
exports.findRxByRxNumber = async (rxNumber) => {
  const [rx] = await dRxRepo.findRxsByRxNumber(rxNumber);
  if (!rx) throw E.notFound();
  const patient = await dRxRepo.findPatientById(rx.patient.toString());
  let plan;
  if (rx.plan) plan = await dRxRepo.findPlanById(rx.plan.toString());

  return { ...rx, patient, plan };
};
