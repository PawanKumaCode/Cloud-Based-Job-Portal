const Resume = require("../models/resume");

const uploadResume = async (req, res) => {
  try {
    const resume = await Resume.create({
      userId: req.user.id,
      fileName: req.file.filename,
      filePath: req.file.path,
    });

    res.status(201).json({
      success: true,
      message: "Resume Uploaded",
      resume,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getMyResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      userId: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    res.status(200).json({
      success: true,
      resume,
    });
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
};
