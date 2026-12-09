const PackageIdentifier = require("../models/packageIdentifier");

/**
 * @typedef {{ type: "GTIN", value: string }} GTINCandidate
 * @typedef {{ type: "NDC11", value: string }} NDC11Candidate
 * @typedef {{ type: "NDC10", value: string }} NDC10Candidate
 * @typedef {GTINCandidate[] | NDC11Candidate[] | NDC10Candidate[]} Candidates
 */

/**
 * @param {Candidates} candidates
 * @param {ClientSession} [session]
 * @returns {Promise<PackageIdentifier.PackageIdentifierLean | null>}
 */
exports.findOneByCandidates = async (candidates, session) =>
  await PackageIdentifier.findOne({ $or: candidates })
    .session(session ?? null)
    .lean();
