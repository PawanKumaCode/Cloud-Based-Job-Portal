const User = require("../models/user");
const Job = require("../models/job");
const Application = require("../models/application");
const Resume = require("../models/resume");

const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    const totalResumes = await Resume.countDocuments();

    res.json({
      totalUsers,
      totalJobs,
      totalApplications,
      totalResumes,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getStats,
};
