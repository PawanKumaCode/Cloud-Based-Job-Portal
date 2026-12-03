const Resume = require("../models/resume");
const Application = require("../models/application");
const Job = require("../models/job");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

// Upload Resume
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a resume",
      });
    }

    const resume = await Resume.create({
      userId: req.user.id,
      fileName: req.file.filename,
      filePath: req.file.path,
    });

    res.status(201).json({
      success: true,
      message: "Resume Uploaded",
      resume: {
        _id: resume._id,
        fileName: resume.fileName,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get My Resume
const getMyResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    res.status(200).json({
      success: true,
      resume: {
        _id: resume._id,
        fileName: resume.fileName,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Verify Recruiter Access to Resume
const getAuthorizedResume = async (req, res) => {
  const { jobId, resumeId } = req.params;

  // Validate IDs
  if (
    !mongoose.Types.ObjectId.isValid(jobId) ||
    !mongoose.Types.ObjectId.isValid(resumeId)
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid Job ID or Resume ID",
    });

    return null;
  }

  // Find job
  const job = await Job.findById(jobId);

  if (!job) {
    res.status(404).json({
      success: false,
      message: "Job not found",
    });

    return null;
  }

  // Find resume
  const resume = await Resume.findById(resumeId);

  if (!resume) {
    res.status(404).json({
      success: false,
      message: "Resume not found",
    });

    return null;
  }

  // Admin access
  if (req.user.role === "admin") {
    return resume;
  }

  // Verify job ownership
  if (job.recruiterId?.toString() !== req.user.id.toString()) {
    res.status(403).json({
      success: false,
      message: "You are not authorized to access this job",
    });

    return null;
  }

  // Verify candidate applied to this specific job
  const application = await Application.findOne({
    userId: resume.userId,
    jobId: jobId,
  });

  if (!application) {
    res.status(403).json({
      success: false,
      message: "This candidate has not applied to this job",
    });

    return null;
  }

  return resume;
};

// View Applicant Resume
const viewApplicantResume = async (req, res) => {
  try {
    const resume = await getAuthorizedResume(req, res);

    if (!resume) return;

    const filePath = path.resolve(resume.filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Resume file not found on server",
      });
    }

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `inline; filename="${path.basename(resume.fileName)}"`,
    );

    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Download Applicant Resume
const downloadApplicantResume = async (req, res) => {
  try {
    const resume = await getAuthorizedResume(req, res);

    if (!resume) return;

    const filePath = path.resolve(resume.filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Resume file not found on server",
      });
    }

    res.download(filePath, path.basename(resume.fileName));
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  uploadResume,
  getMyResume,
  viewApplicantResume,
  downloadApplicantResume,
};
