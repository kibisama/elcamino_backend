const E = require("./error");

/**
 * @param {string} first13Digits
 * @returns {string}
 */
const calculateGtin14CheckDigit = (first13Digits) => {
  let sum = 0;
  for (let i = 0; i < 13; i++) {
    sum += Number(first13Digits[i]) * (i % 2 === 0 ? 3 : 1);
  }
  return ((10 - (sum % 10)) % 10).toString();
};

/**
 * @param {string} gtin
 */
const validateDrugGtin = (gtin) => {
  if (typeof gtin !== "string" || !/^\d{14}$/.test(gtin)) throw E.invalidGtin();

  // 포장 식별자 검증 ("9"는 가변 수량 품목용이므로 일반 의약품에서 제외)
  if (gtin[0] === "9") throw E.invalidGtin();

  // FDA 의약품 접두사
  if (gtin.slice(1, 3) !== "03") throw E.invalidGtin();

  // GS1 Check Digit

  if (calculateGtin14CheckDigit(gtin.slice(0, 13)) !== gtin[13])
    throw E.invalidGtin();
};
exports.validateDrugGtin = validateDrugGtin;

/**
 * @param {string} gtin
 * @returns {string[]}
 */
const extractNdcCandidatesFromGtin = (gtin) => {
  const ndc10 = gtin.slice(3, 13);

  return [
    `0${ndc10.slice(0, 4)}${ndc10.slice(4, 8)}${ndc10.slice(8, 10)}`,
    `${ndc10.slice(0, 5)}0${ndc10.slice(5, 8)}${ndc10.slice(8, 10)}`,
    `${ndc10.slice(0, 5)}${ndc10.slice(5, 9)}0${ndc10.slice(9, 10)}`,
  ];
};
exports.extractNdcCandidatesFromGtin = extractNdcCandidatesFromGtin;
