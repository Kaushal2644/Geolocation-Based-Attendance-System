const { Subject } = require("../models/Subject");
const { HttpError } = require("../utils/httpError");

async function listSubjects() {
  return Subject.find().sort({ className: 1, name: 1 }).lean();
}

async function createSubject({ name, subjectCode, facultyName, className }) {
  const exists = await Subject.findOne({ name, className });
  if (exists) throw new HttpError(409, "Subject already exists for this class");
  const codeExists = await Subject.findOne({ subjectCode });
  if (codeExists) throw new HttpError(409, "Subject code already exists");
  return Subject.create({ name, subjectCode, facultyName, className });
}

async function updateSubject(id, { name,subjectCode, facultyName, className }) {
  const subject = await Subject.findById(id);
  if (!subject) throw new HttpError(404, "Subject not found");

  const exists = await Subject.findOne({
    _id: { $ne: id },
    name,
    className,
  });
  if (exists) throw new HttpError(409, "Subject already exists for this class");
  const codeExists = await Subject.findOne({
    _id: { $ne: id },
    subjectCode,
  });

  if (codeExists) throw new HttpError(409, "Subject code already exists");

  subject.name = name;
  subject.subjectCode = subjectCode;
  subject.facultyName = facultyName;
  subject.className = className;
  await subject.save();
  return subject;
}

async function deleteSubject(id) {
  const deleted = await Subject.findByIdAndDelete(id);
  if (!deleted) throw new HttpError(404, "Subject not found");
}

module.exports = { listSubjects, createSubject, updateSubject, deleteSubject };
