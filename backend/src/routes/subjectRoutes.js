const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const SubjectController = require("../controllers/SubjectController");

const subjectRoutes = express.Router();

subjectRoutes.get("/", requireAuth, SubjectController.getAll);
subjectRoutes.post("/", requireAuth, requireRole("admin"), SubjectController.create);
subjectRoutes.put("/:id", requireAuth, requireRole("admin"), SubjectController.update);
subjectRoutes.delete("/:id", requireAuth, requireRole("admin"), SubjectController.remove);

module.exports = { subjectRoutes };
