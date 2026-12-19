import Company from "./company.model.js";
import Management from "./management.model.js";
import Session from "./session.model.js";
import Student from "./student.model.js";

export { Company, Management, Session, Student };

export async function initialiseAuthModels() {
  await Promise.all([
    Student.init(),
    Company.init(),
    Management.init(),
    Session.init(),
  ]);
}
