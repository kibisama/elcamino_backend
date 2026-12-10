const E = require("../utils/error");
const Package = require("../models/package");
const PackageIdentifier = require("../models/packageIdentifier");
const { runInTransaction } = require("../utils/db");

/**
 * @param {PackageIdentifier.CreatePackageIdentifierInput} input
 * @param {ClientSession} [session]
 * @returns {Promise<PackageIdentifier.PackageIdentifierLean>}
 */
const upsertIdentifier = async ({ type, value, packageId }, session) => {
  const filter = { type, value };

  /** @type {import("mongoose").UpdateQuery<PackageIdentifier.PackageIdentifierSchema>} */
  const update = {};
  if (packageId) update.$set = { packageId };

  update.$setOnInsert = { type, value };

  return PackageIdentifier.findOneAndUpdate(filter, update, {
    upsert: true,
    returnDocument: "after",
    runValidators: true,
    session,
  }).lean();
};
exports.upsertIdentifier = upsertIdentifier;

/**
 * @param {Partial<Pick<PackageIdentifier.CreatePackageIdentifierInput, "type" | "value">>} filter
 * @returns {Promise<Array<PackageIdentifier.PackageIdentifierLean>>}
 */
exports.findUnlinkedIdentifiers = async (filter) =>
  PackageIdentifier.find({
    ...filter,
    packageId: null,
  }).lean();

/**
 * @param {string | ObjectId} id
 * @returns {Promise<Package.PackageLean | null>}
 */
exports.findPackageById = async (id) => Package.findById(id).lean();

/**
 * @param {string} ndc11
 * @param {Package.CreatePackageInput} input
 * @returns {Promise<Package.PackageLean>}
 */
exports.upsertPackage = async (ndc11, input) =>
  runInTransaction(async (session) => {
    const identifier = await upsertIdentifier(
      { type: "NDC11", value: ndc11 },
      session,
    );
    const { _id, __v, packageId } = identifier;
    if (packageId) {
      const pkg = await Package.findById(packageId).lean();
      if (pkg) return pkg;
      throw E.packageNotFound();
    }
    const [newPkg] = await Package.create([input], { session });
    const updateResult = await PackageIdentifier.updateOne(
      { _id, __v, packageId: null },
      { $set: { packageId: newPkg._id }, $inc: { __v: 1 } },
      { session },
    );
    if (!updateResult.modifiedCount) throw E.conflict();
    return newPkg.toObject();
  });
