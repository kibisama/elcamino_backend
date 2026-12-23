const path = require("path");
const fs = require("fs");
const PDFDocument = require("pdfkit");
const logger = require("../config/logger");
const { getSetting } = require("../services/setting");

const LOGO_PATH = path.join(__dirname, "../assets/logo.png");
let LOGO_BUFFER = null;
try {
  LOGO_BUFFER = fs.readFileSync(LOGO_PATH);
} catch {
  //
}

/**
 * @param {PDFKit.PDFDocumentOptions} options
 * @returns {PDFKit.PDFDocument}
 */
exports.createDocument = (options = {}) =>
  new PDFDocument({
    size: options.size || "LETTER",

    layout: options.layout || "portrait",

    margins: {
      top: 50,
      bottom: 50,
      left: 50,
      right: 50,
      ...options.margins,
    },

    bufferPages: true,

    autoFirstPage: true,

    compress: true,
  });

/**
 * @param {PDFKit.PDFDocument} doc
 */
exports.headerAndFooter = async (doc) => {
  const { store } = await getSetting();

  const pages = doc.bufferedPageRange();
  const pageWidth = doc.page.width;
  const leftMargin = doc.page.margins.left;
  const rightMargin = doc.page.margins.right;
  const contentWidth = pageWidth - leftMargin - rightMargin;

  const headerHeight = 55;
  const lineSpacing = 0.01;

  const textPrimaryColor = "#111111";
  const textSecondaryColor = "#555555";

  const dividerLineWidth = 0.5;
  const dividerColor = "#E0E0E0";

  const managerName = `${store.managerFN} ${store.managerLN}`;

  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(i);

    const marginB = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;

    // ==========================================
    // Header
    // ==========================================
    if (LOGO_BUFFER) doc.image(LOGO_BUFFER, leftMargin, -25, { width: 180 });
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(textPrimaryColor)
      .text(store.name, leftMargin, 15, {
        width: contentWidth,
        align: "right",
      })
      .moveDown(lineSpacing)
      .font("Helvetica")
      .fontSize(7)
      .fillColor(textSecondaryColor)
      .text(store.street, {
        width: contentWidth,
        align: "right",
      })
      .moveDown(lineSpacing)
      .text(`${store.city}, ${store.state} ${store.zip}`, {
        width: contentWidth,
        align: "right",
      })
      .moveDown(lineSpacing)
      .text(`Phone: ${store.phone} | Fax: ${store.fax}`, {
        width: contentWidth,
        align: "right",
      });

    // ==========================================
    // Divider
    // ==========================================
    doc
      .moveTo(leftMargin, headerHeight)
      .lineTo(pageWidth - rightMargin, headerHeight)
      .strokeColor(dividerColor)
      .lineWidth(dividerLineWidth)
      .stroke();

    // ==========================================
    // 2. 하단 푸터 (구분선 -> HIPAA -> 사명/PIC -> URL/페이지)
    // ==========================================
    const footerLineY = doc.page.height - 66;
    const hipaaTextY = doc.page.height - 59;
    const storeInfoY = doc.page.height - 46;
    const urlPageY = doc.page.height - 34;

    doc
      .moveTo(leftMargin, footerLineY)
      .lineTo(pageWidth - rightMargin, footerLineY)
      .strokeColor("#E0E0E0")
      .lineWidth(0.5)
      .stroke();

    // 1줄: HIPAA 안내문
    doc
      .font("Helvetica")
      .fontSize(6.5)
      .fillColor("#999999")
      .text(
        "PRIVACY NOTICE: This document may contain Protected Health Information (PHI) regulated under HIPAA. Any unauthorized use, disclosure, or distribution is strictly prohibited.",
        leftMargin,
        hipaaTextY,
        {
          width: contentWidth,
          align: "left",
          lineBreak: false,
        },
      );

    // 2줄: 스토어명 | PIC (Manager)
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#777777")
      .text(`${store.name}  |  PIC: ${managerName}`, leftMargin, storeInfoY, {
        width: contentWidth,
        align: "left",
        lineBreak: false,
      });

    // 3줄: 회사 홈페이지 URL (좌) + 페이지 번호 (우)
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#888888")
      .text(store.url || "", leftMargin, urlPageY, {
        width: contentWidth - 70,
        align: "left",
        lineBreak: false,
      })
      .text(`Page ${i + 1} of ${pages.count}`, leftMargin, urlPageY, {
        width: contentWidth,
        align: "right",
        lineBreak: false,
      });

    doc.page.margins.bottom = marginB;
  }
};
