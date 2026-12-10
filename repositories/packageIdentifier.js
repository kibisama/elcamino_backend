const E = require("../utils/error");
const PackageIdentifier = require("../models/packageIdentifier");

/**
 * @param {PackageIdentifier.CreatePackageIdentifierInput} input
 * @param {ClientSession} [session]
 * @returns {Promise<PackageIdentifier.PackageIdentifierLean>}
 */
exports.upsert = async ({ type, value, packageId }, session) => {
  const filter = { type, value };

  /** @type {import("mongoose").UpdateQuery<PackageIdentifier.PackageIdentifierSchema>} */
  const update = {};
  if (packageId) update.$set = { packageId };

  update.$setOnInsert = { type, value };

  return PackageIdentifier.findOneAndUpdate(filter, update, {
    upsert: true,
    returnDocument: "after",
    session,
  }).lean();
};

/**
 * @param {Partial<Pick<PackageIdentifier.CreatePackageIdentifierInput, "type" | "value">>} filter
 * @returns {Promise<Array<PackageIdentifier.PackageIdentifierLean>}
 */
exports.findUnlinked = async (filter) =>
  PackageIdentifier.find({
    ...filter,
    packageId: null,
  }).lean();
