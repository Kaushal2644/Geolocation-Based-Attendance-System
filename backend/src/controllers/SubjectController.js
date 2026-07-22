const { z } = require("zod");
const { asyncHandler } = require("../utils/asyncHandler");
const SubjectService = require("../services/SubjectService");

const createSchema = z.object({
  name: z.string().min(2),
  subjectCode: z.string().min(2),
  facultyName: z.string().min(2),
  className: z.string().min(2),
});
const idSchema = z.object({
  id: z.string().min(1),
});

const getAll = asyncHandler(async (req, res) => {
  const items = await SubjectService.listSubjects();
  res.json({ items });
});

const create = asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const subject = await SubjectService.createSubject(input);
  res.status(201).json({ subject });
});

const update = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const input = createSchema.parse(req.body);
  const subject = await SubjectService.updateSubject(id, input);
  res.json({ subject });
});

const remove = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  await SubjectService.deleteSubject(id);
  res.json({ ok: true });
});

module.exports = { getAll, create, update, remove };
