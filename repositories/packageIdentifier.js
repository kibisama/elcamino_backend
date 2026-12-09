const E = require("../utils/error");
const PackageIdentifier = require("../models/packageIdentifier");

/**
 * @param {PackageIdentifier.CreatePackageIdentifierInput} input
 * @param {ClientSession} [session]
 * @returns {Promise<PackageIdentifier.PackageIdentifierLean>}
 */
exports.create = async (input, session) => {
  const [pi] = await PackageIdentifier.create([input], { session });
  return pi.toObject();
};
