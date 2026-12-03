const { getDocumentTemplateHelper } = require("../Controllers/documentTemplateController");
const { getEmailTemplatesHelper } = require("../Controllers/emailTemplateController");
const { getIssuerAndreturnerAndApproverSignaturesHelper } = require("../Controllers/signatureController");
const { sendEmail } = require("./azureGraphConnection");
const { query } = require("./pg_dbConnection");

const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const puppeteer = require("puppeteer");

const STORAGE_BASE = process.env.PDF_STORAGE_PATH || "/mnt/asset-docs";

// ---------- Per-form-type config (replaces the if/else chains) ----------
const FORM_CONFIG = {
  "Student-Issue": { title: "Asset Issue Form", emailPhrase: "issued to you", folder: "Issuing", sigStatus: "Assigned" },
  "Staff-Issue": { title: "Asset Issue Form", emailPhrase: "issued to you", folder: "Issuing", sigStatus: "Assigned" },
  "Loan-Issue": { title: "Asset Loan Form", emailPhrase: "loaned to you", folder: "Loan", sigStatus: "Loaned" },
  "Return-form": { title: "Asset Return Form", emailPhrase: "returned by you", folder: "Return", sigStatus: "Returned" },
};

// ---------- Images: read once, not on every request ----------
const toDataUri = (file, mime) => `data:${mime};base64,${fs.readFileSync(path.join(process.cwd(), "public", file)).toString("base64")}`;

let images;
const getImages = () => {
  if (!images) {
    images = {
      spu_logo: toDataUri("SPU_logo.png", "image/png"),
      page_banner: toDataUri("page_banner.png", "image/png"),
    };
  }
  return images;
};

// ---------- One shared browser instead of launching one per PDF ----------
let browserPromise;
const getBrowser = () => {
  if (!browserPromise) {
    browserPromise = puppeteer.launch({ headless: true });
    browserPromise.then((b) => b.on("disconnected", () => (browserPromise = null)));
  }
  return browserPromise;
};

const generatePdf = async (html) => {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setContent(html, { waitUntil: "networkidle0" });
    return await page.pdf({ format: "A4", printBackground: true });
  } finally {
    await page.close(); // close the page, keep the browser
  }
};

const safeName = (name) => String(name).replace(/[^a-zA-Z0-9._-]/g, "_");

// ---------- 1. Build: data + template + PDF. No side effects. ----------
const buildForm = async ({ user_id, device_id, formType, transactionId }) => {
  const config = FORM_CONFIG[formType];

  if (!config) throw new Error(`Unknown form type: ${formType}`);

  const [{ documents }, { template }] = await Promise.all([getDocumentTemplateHelper(formType), getEmailTemplatesHelper("Send-Form")]);
  const pdfTemplate = documents[0]?.template_content;
  if (!pdfTemplate) throw new Error(`PDF template not found for ${formType}`);

  const deviceRes = await query(`SELECT * FROM "deviceUserDetails" WHERE id = $1`, [device_id]);
  const device = deviceRes.rows[0];
  if (!device) throw new Error("Device not found");

  const isStudent = String(user_id).length >= 6;
  const userRes = await query(isStudent ? `SELECT * FROM "studentDetails" WHERE student_number = $1` : `SELECT * FROM "StaffDetails" WHERE staff_no = $1`, [user_id]);
  const user = userRes.rows[0];
  if (!user) throw new Error("User not found");

  // replaces the sigStatus line
  const sig = (await getIssuerAndreturnerAndApproverSignaturesHelper(transactionId))[0] || {};

  // One replacements object for ALL form types. Keys a template doesn't use are ignored.
  const replacements = {
    ...getImages(),
    year: new Date().getFullYear(),

    name: user.name,
    surname: user.surname,
    phone_number: user.phone_number,
    id_number: user.id_number,
    student_number: user.student_number,
    staff_no: user.staff_no,
    course_code: user.course_code,
    course_name: user.course_name,
    faculty_name: user.faculty_name,
    department_name: user.department_name,
    post_name: user.post_name,
    student_signature: user.student_signature,
    staff_signature: user.staff_signature,

    category: device.category,
    make: device.make,
    model: device.model,
    serial_no: device.serial_no,
    serial_number: device.serial_no, // both spellings used by your templates
    asset_tag: device.asset_tag,
    purchase_price: device.purchase_price,
    issue_date: device.issue_date,

    return_date: sig.return_date,
    issuerfullname: sig.issuerfullname,
    issuersignature: sig.issuersignature,
    approverfullname: sig.approverfullname,
    approversignature: sig.approversignature,
    returnerfullname: sig.returnerfullname,
    returnersignature: sig.returnersignature,
  };

  const fill = (tpl) => tpl.replace(/{{(\w+)}}/g, (_, key) => replacements[key] ?? "");

  const pdfBuffer = await generatePdf(fill(pdfTemplate));

  let emailHtml = template[0].template_content;
  emailHtml = emailHtml
    .replace(/{{recipient_name}}/g, `${user.name} ${user.surname}`)
    .replace(/{{form_type}}/g, config.emailPhrase)
    .replace(/{{title}}/g, config.title);

  const fullName = `${user.name} ${user.surname}`;
  return {
    pdfBuffer,
    emailHtml,
    subject: `${config.title} - ${fullName}`,
    fileName: `${formType} - ${device.make} - ${device.model} - ${device.asset_tag || device.serial_no} - ${fullName}.pdf`,
    folder: config.folder,
    emailFileName: `${fullName}.pdf`,
    recieverEmail: user.email,
  };
};

const assetsDepartmentEmailTemplate = async (name) => {
  const { template } = await getEmailTemplatesHelper(name);

  let emailHtml = template[0].template_content;

  return emailHtml;
};

// ---------- 2. Save to the share ----------
const saveFormToStorage = async ({ folder, fileName, pdfBuffer, formType }) => {
  const dir = path.join(STORAGE_BASE, safeName(folder), String(new Date().getFullYear()), new Date().toLocaleString("en-ZA", { month: "long" }), formType);
  await fsp.mkdir(dir, { recursive: true });

  const finalPath = path.join(dir, safeName(fileName));
  const tmpPath = finalPath + ".tmp";
  await fsp.writeFile(tmpPath, pdfBuffer);
  await fsp.rename(tmpPath, finalPath);
  return finalPath;
};

// ---------- 3. Email ----------
const emailForm = async ({ to, subject, emailHtml, pdfBuffer, emailFileName }) => {
  await sendEmail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    html: emailHtml,
    attachments: [
      { filename: "ict_banner.png", path: path.join(process.cwd(), "public", "ict_banner.png"), cid: "ict_banner_image" },
      { filename: emailFileName, content: pdfBuffer, contentType: "application/pdf" },
    ],
  });

  return true;
};

module.exports = { buildForm, saveFormToStorage, emailForm, assetsDepartmentEmailTemplate };
