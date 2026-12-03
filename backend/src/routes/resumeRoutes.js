const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const recruiterOnly = require("../middleware/recruiterMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  uploadResume,
  getMyResume,
  viewApplicantResume,
  downloadApplicantResume,
} = require("../controllers/resumeController");

// Upload Resume
router.post("/upload", protect, upload.single("resume"), uploadResume);

// Get Logged-in User's Resume
router.get("/my-resume", protect, getMyResume);

// View Applicant Resume
router.get(
  "/:jobId/:resumeId/view",
  protect,
  recruiterOnly,
  viewApplicantResume,
);

// Download Applicant Resume
router.get(
  "/:jobId/:resumeId/download",
  protect,
  recruiterOnly,
  downloadApplicantResume,
);

module.exports = router;
