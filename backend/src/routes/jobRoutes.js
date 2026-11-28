const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createJob,
  getJobs,
  applyJob,
  getMyApplications,
  getRecruiterJobs,
  getApplicants,
  deleteJob,
} = require("../controllers/jobController");
router.post("/", protect, createJob);
router.get("/", getJobs);
router.get("/my-applications", protect, getMyApplications);
router.get("/recruiter-jobs", protect, getRecruiterJobs);
router.post("/apply", protect, applyJob);
router.get("/applicants/:jobId", protect, getApplicants);
router.delete("/:id", protect, deleteJob);
module.exports = router;
