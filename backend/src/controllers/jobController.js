const Job = require("../models/job");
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

    const applications = await Application.find({
      jobId,
    })
      .populate("userId", "name email")
      .populate("jobId", "title company");

    const applicantsWithResume = await Promise.all(
      applications.map(async (application) => {
        const resume = await Resume.findOne({
          userId: application.userId._id,
        });

        return {
          application,
          resume,
        };
      }),
    );

    res.status(200).json({
      success: true,
      applicants: applicantsWithResume,
    });
  } catch (error) {
    res.status(500).json({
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
