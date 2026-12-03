const recruiterOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (req.user.role !== "recruiter" && req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Recruiter privileges required.",
    });
  }

  next();
};

module.exports = recruiterOnly;
