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

  const fullAddress = `${store.street}, ${store.city}, ${store.state} ${store.zip}`;
  const contactLine = `Tel: ${store.phone}  |  Fax: ${store.fax}  |  Email: ${store.email}`;
  const managerName = `${store.managerFN} ${store.managerLN}`;

  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(i);

    if (LOGO_BUFFER) doc.image(LOGO_BUFFER, leftMargin, 25, { width: 105 });

    // 우측 상단 스토어명 및 연락처
    doc
      .font("Helvetica-Bold") // 한글 포함 시 등록된 한글 Bold 폰트로 교체
      .fontSize(11)
      .fillColor("#111111")
      .text(store.name, leftMargin, 28, {
        width: contentWidth,
        align: "right",
      });

    doc
      .font("Helvetica") // 한글 포함 시 등록된 한글 Regular 폰트로 교체
      .fontSize(8.5)
      .fillColor("#555555")
      .text(fullAddress, leftMargin, 43, {
        width: contentWidth,
        align: "right",
      })
      .text(contactLine, leftMargin, 55, {
        width: contentWidth,
        align: "right",
      })
      .text(`Manager: ${managerName}`, leftMargin, 67, {
        width: contentWidth,
        align: "right",
      });

    // 헤더 하단 구분선 (Y: 85)
    doc
      .moveTo(leftMargin, 85)
      .lineTo(pageWidth - rightMargin, 85)
      .strokeColor("#CCCCCC")
      .lineWidth(0.8)
      .stroke();

    // ==========================================
    // 2. 하단 푸터 (스토어 요약 정보 + 페이지 번호)
    // ==========================================
    const footerLineY = doc.page.height - 45;
    const footerTextY = doc.page.height - 37;

    doc
      .moveTo(leftMargin, footerLineY)
      .lineTo(pageWidth - rightMargin, footerLineY)
      .strokeColor("#E0E0E0")
      .lineWidth(0.5)
      .stroke();

    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#888888")
      .text(`${store.name} | ${fullAddress}`, leftMargin, footerTextY, {
        width: contentWidth - 60,
        align: "left",
      })
      .text(`Page ${i + 1} of ${pages.count}`, leftMargin, footerTextY, {
        width: contentWidth,
        align: "right",
      });
  }
};
