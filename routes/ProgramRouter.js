const { Router } = require("express");
const AuthMid = require("../middlewares/AuthMid");
const {
  addProgramme,
  getAllProgrammes,
  getProgrammeById,
  updateProgramme,
  deleteProgramme,
  addLearnerProgrammes
} = require("../controllers/ProgramController");
const { authorize } = require("../middlewares/authorize");

const ProgramRouter = Router();

// Programme CRUD routes
ProgramRouter.post("/", AuthMid, authorize("admin"), addProgramme);
ProgramRouter.get("/", AuthMid, getAllProgrammes);
ProgramRouter.get("/:id", AuthMid, authorize("admin"), getProgrammeById);
ProgramRouter.put("/:id", AuthMid, authorize("admin"), updateProgramme);
ProgramRouter.delete("/:id", AuthMid, authorize("admin"), deleteProgramme);

// Learner programme route
ProgramRouter.post("/learner", AuthMid, authorize("admin"), addLearnerProgrammes);

module.exports = ProgramRouter;
