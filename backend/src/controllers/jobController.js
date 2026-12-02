const Job = require("../models/job");
const mongoose = require("mongoose");
const Application = require("../models/application");
const Resume = require("../models/resume");
// Create Job
const createJob = async (req, res) => {
  try {
    const { title, company, description, salary, location } = req.body;

    const job = await Job.create({
      title,
      company,
      description,
      salary,
      location,
      recruiterId: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Job Created",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Jobs
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find();

    res.status(200).json({
      success: true,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const applyJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    const existingApplication = await Application.findOne({
      userId: req.user.id,
      jobId,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: "Already Applied",
      });
    }

    const application = await Application.create({
      userId: req.user.id,
      jobId,
    });

    res.status(201).json({
      success: true,
      message: "Application Submitted",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      userId: req.user.id,
    }).populate("jobId");

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getRecruiterJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      recruiterId: req.user.id,
    });

    res.status(200).json({
      success: true,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const resume = require("../models/resume");

const getApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Validate MongoDB Job ID
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Job ID",
      });
    }

    // Find the requested job
    const job = await Job.findById(jobId).select("title company recruiterId");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Verify that this job belongs to the logged-in recruiter
    if (job.recruiterId?.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these applicants",
      });
    }

    // Find all applications for this job
    const applications = await Application.find({ jobId })
      .sort({ createdAt: -1 })
      .populate("userId", "name email")
      .populate("jobId", "title company");

    // Attach resume information to each applicant
    const applicantsWithResume = await Promise.all(
      applications.map(async (application) => {
        if (!application.userId?._id) {
          return {
            application,
            resume: null,
          };
        }

        const resume = await Resume.findOne({
          userId: application.userId._id,
        }).select("fileName createdAt");

        return {
          application,
          resume,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      job: {
        _id: job._id,
        title: job.title,
        company: job.company,
      },
      applicants: applicantsWithResume,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Job
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Only the recruiter who created the job can delete it
    if (job.recruiterId?.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this job",
      });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createJob,
  getJobs,
  applyJob,
  getMyApplications,
  getRecruiterJobs,
  getApplicants,
  deleteJob,
};
