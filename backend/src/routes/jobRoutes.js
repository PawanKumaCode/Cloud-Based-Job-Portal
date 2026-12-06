const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const recruiterOnly = require("../middleware/recruiterMiddleware");

const {
  createJob,
  getJobs,
  applyJob,
  getMyApplications,
  getRecruiterJobs,
  getApplicants,
  updateApplicationStatus,
  getRecruiterAnalytics,
  deleteJob,
} = require("../controllers/jobController");

// Create Job
router.post("/", protect, recruiterOnly, createJob);

// Get All Jobs
router.get("/", getJobs);

// Get My Applications
router.get("/my-applications", protect, getMyApplications);

// Get Recruiter's Jobs
router.get("/recruiter-jobs", protect, recruiterOnly, getRecruiterJobs);

// Apply for Job
router.post("/apply", protect, applyJob);

// Get Applicants
router.get("/applicants/:jobId", protect, recruiterOnly, getApplicants);

// Update Application Status
router.patch(
  "/applications/:applicationId/status",
  protect,
  recruiterOnly,
  updateApplicationStatus,
);
// Get Recruiter Analytics
router.get(
  "/recruiter-analytics",
  protect,
  recruiterOnly,
  getRecruiterAnalytics,
);
// Delete Job
router.delete("/:id", protect, recruiterOnly, deleteJob);

module.exports = router;
