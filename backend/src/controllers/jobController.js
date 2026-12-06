const Job = require("../models/job");
const mongoose = require("mongoose");
const Application = require("../models/application");
const Resume = require("../models/resume");

// Escape special characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create Job
const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      description,
      salary,
      location,
      jobType,
      experienceLevel,
    } = req.body;

    const job = await Job.create({
      title,
      company,
      description,
      salary,
      location,
      jobType,
      experienceLevel,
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

// Get All Jobs with Search and Filters
const getJobs = async (req, res) => {
  try {
    const { search, location, jobType, experienceLevel, minSalary, maxSalary } =
      req.query;

    const filters = {};

    // Search by title, company or description
    if (search && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), "i");

      filters.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { description: searchRegex },
      ];
    }

    // Filter by location
    if (location && location.trim()) {
      filters.location = new RegExp(escapeRegex(location.trim()), "i");
    }

    // Filter by job type
    const allowedJobTypes = [
      "Full-time",
      "Part-time",
      "Internship",
      "Contract",
    ];

    if (jobType) {
      if (!allowedJobTypes.includes(jobType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid job type",
        });
      }

      filters.jobType = jobType;
    }

    // Filter by experience level
    const allowedExperienceLevels = ["Entry-level", "Mid-level", "Senior"];

    if (experienceLevel) {
      if (!allowedExperienceLevels.includes(experienceLevel)) {
        return res.status(400).json({
          success: false,
          message: "Invalid experience level",
        });
      }

      filters.experienceLevel = experienceLevel;
    }

    // Filter by salary range
    const salaryFilter = {};

    if (minSalary !== undefined && minSalary !== "") {
      const minimum = Number(minSalary);

      if (!Number.isFinite(minimum) || minimum < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid minimum salary",
        });
      }

      salaryFilter.$gte = minimum;
    }

    if (maxSalary !== undefined && maxSalary !== "") {
      const maximum = Number(maxSalary);

      if (!Number.isFinite(maximum) || maximum < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid maximum salary",
        });
      }

      salaryFilter.$lte = maximum;
    }

    if (
      salaryFilter.$gte !== undefined &&
      salaryFilter.$lte !== undefined &&
      salaryFilter.$gte > salaryFilter.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum salary cannot exceed maximum salary",
      });
    }

    if (Object.keys(salaryFilter).length > 0) {
      filters.salary = salaryFilter;
    }

    const jobs = await Job.find(filters).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Apply for Job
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

// Get My Applications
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

// Get Recruiter's Jobs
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

// Get Applicants for a Job
const getApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Job ID",
      });
    }

    const job = await Job.findById(jobId).select("title company recruiterId");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    if (job.recruiterId?.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these applicants",
      });
    }

    const applications = await Application.find({ jobId })
      .sort({ createdAt: -1 })
      .populate("userId", "name email")
      .populate("jobId", "title company");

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
        })
          .sort({ createdAt: -1 })
          .select("fileName createdAt");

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

// Update Application Status
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Application ID",
      });
    }

    const allowedStatuses = [
      "Pending",
      "Under Review",
      "Shortlisted",
      "Accepted",
      "Rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const application = await Application.findById(applicationId).populate(
      "jobId",
      "recruiterId title company",
    );

    if (!application || !application.jobId) {
      return res.status(404).json({
        success: false,
        message: "Application or associated job not found",
      });
    }

    if (application.jobId.recruiterId?.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application",
      });
    }

    application.status = status;
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Get Recruiter Dashboard Analytics
const getRecruiterAnalytics = async (req, res) => {
  try {
    // Find all jobs posted by the logged-in recruiter
    const jobs = await Job.find({
      recruiterId: req.user.id,
    }).select("_id");

    const jobIds = jobs.map((job) => job._id);

    // Count applications grouped by status
    const applicationStats = await Application.aggregate([
      {
        $match: {
          jobId: { $in: jobIds },
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // Initialize all status counts
    const statusCounts = {
      Pending: 0,
      "Under Review": 0,
      Shortlisted: 0,
      Accepted: 0,
      Rejected: 0,
    };

    // Populate actual counts
    applicationStats.forEach((item) => {
      statusCounts[item._id] = item.count;
    });

    // Calculate total applications
    const totalApplications = Object.values(statusCounts).reduce(
      (total, count) => total + count,
      0,
    );

    return res.status(200).json({
      success: true,
      analytics: {
        totalJobs: jobs.length,
        totalApplications,
        pending: statusCounts.Pending,
        underReview: statusCounts["Under Review"],
        shortlisted: statusCounts.Shortlisted,
        accepted: statusCounts.Accepted,
        rejected: statusCounts.Rejected,
      },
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
  updateApplicationStatus,
  getRecruiterAnalytics,
  deleteJob,
};
