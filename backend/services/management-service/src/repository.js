import { ObjectId } from "mongodb";
import { applications, companies, internships, managers, reports, settings, students } from "./db.js";
import { account, companyApproval, moderationReport, platformSettings, settingsDocument } from "./mappers.js";
import { fail } from "./security.js";
const oid = (value) => ObjectId.isValid(value) ? new ObjectId(value) : fail(400, "Invalid record ID.");
async function overview() {
  const [studentRows, companyRows, managerRows, reportRows, setting, internshipCount, applicationCount] = await Promise.all([
    students.find({}, { projection: { password_hash: 0 } }).sort({ created_at: -1 }).toArray(),
    companies.find({}, { projection: { password_hash: 0 } }).sort({ created_at: -1 }).toArray(),
    managers.find({}, { projection: { password_hash: 0 } }).sort({ created_at: -1 }).toArray(),
    reports.find({}).sort({ created_at: -1 }).limit(500).toArray(),
    settings.findOne({}, { sort: { updated_at: -1 } }), internships.countDocuments(), applications.countDocuments(),
  ]);
  return { approvals: companyRows.map(companyApproval), users: [...studentRows.map((row) => account(row, "Student")), ...companyRows.map((row) => account(row, "Organisation")), ...managerRows.map((row) => account(row, "Administrator"))], reports: reportRows.map(moderationReport), settings: platformSettings(setting), metrics: { internships: internshipCount, applications: applicationCount } };
}
async function updateApproval(recordId, value) { if (!["Pending", "Needs info", "Approved", "Rejected"].includes(value.status)) fail(400, "Invalid approval status."); const result = await companies.updateOne({ _id: oid(recordId) }, { $set: { verified: value.status === "Approved", approval_status: value.status, approval_notes: value.notes || "", updated_at: new Date() } }); if (!result.matchedCount) fail(404, "Organisation not found."); }
async function updateAccount(recordId, role, value) { if (!["Student", "Organisation", "Administrator"].includes(role)) fail(400, "Invalid account role."); if (!["Active", "Suspended", "Invited"].includes(value.status)) fail(400, "Invalid account status."); const collection = role === "Student" ? students : role === "Organisation" ? companies : managers; const result = await collection.updateOne({ _id: oid(recordId) }, { $set: { account_status: value.status, status_notes: value.notes || "", updated_at: new Date() } }); if (!result.matchedCount) fail(404, "Account not found."); }
async function updateReport(recordId, value) { if (!["Open", "Upheld", "Dismissed"].includes(value.status)) fail(400, "Invalid report status."); const result = await reports.updateOne({ _id: oid(recordId) }, { $set: { status: value.status, notes: value.notes || "", updated_at: new Date() } }); if (!result.matchedCount) fail(404, "Report not found."); }
async function saveSettings(value) { const current = await settings.findOne({}, { sort: { updated_at: -1 }, projection: { _id: 1 } }); if (current) await settings.updateOne({ _id: current._id }, { $set: settingsDocument(value) }); else await settings.insertOne(settingsDocument(value)); }
export default { overview, updateApproval, updateAccount, updateReport, saveSettings };
