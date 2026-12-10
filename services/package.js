// const { getNdcStatus} = require("./rxnav");
const cache = require("../utils/cache");

/**
 * @param {string} key
 * @returns {string}
 */
const getGtinKey = (key) => `gtin:${key}`;

/**
 * @param {string} key
 * @returns {string}
 */
const getNdc10Key = (key) => `ndc10:${key}`;

/**
 * @param {string} key
 * @returns {string}
 */
const getNdc11Key = (key) => `ndc11:${key}`;

/**
 * @param {string} key
 * @returns {string}
 */
const getUpcAKey = (key) => `upca:${key}`;

/**
 * @param {string} key
 * @returns {string}
 */
const getUpcEKey = (key) => `upce:${key}`;
