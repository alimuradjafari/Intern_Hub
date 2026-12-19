import test from "node:test";
import assert from "node:assert/strict";
import { ObjectId } from "mongodb";
import { account, companyApproval, platformSettings, settingsDocument } from "../src/mappers.js";
test("maps company approval without exposing credentials", () => { const mapped = companyApproval({ _id: new ObjectId(), company_name: "Acme", verified: false, password_hash: "secret" }); assert.equal(mapped.name, "Acme"); assert.equal(mapped.status, "Pending"); assert.equal("password_hash" in mapped, false); });
test("maps canonical roles and settings", () => { assert.equal(account({ _id: new ObjectId(), first_name: "A", last_name: "B", email: "x@example.test" }, "Student").name, "A B"); const stored = settingsDocument(platformSettings({ min_match_score_threshold: 70, maintenance_mode: true })); assert.equal(stored.min_match_score_threshold, 70); assert.equal(stored.maintenance_mode, true); });
