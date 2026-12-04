import { useCallback, useEffect, useState } from "react";
import API from "../services/api";

function Applicants() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applicants, setApplicants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [applicantsLoading, setApplicantsLoading] = useState(false);

  const [error, setError] = useState("");
  const [applicantError, setApplicantError] = useState("");
  const [resumeAction, setResumeAction] = useState("");

  // Application status states
  const [statusDrafts, setStatusDrafts] = useState({});
  const [statusSavingId, setStatusSavingId] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const res = await API.get("/jobs/recruiter-jobs", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setJobs(Array.isArray(res.data.jobs) ? res.data.jobs : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your job listings.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const fetchApplicants = async (job) => {
    try {
      setSelectedJobId(job._id);
      setApplicants([]);
      setApplicantError("");
      setStatusMessage("");
      setStatusDrafts({});
      setApplicantsLoading(true);

      const token = localStorage.getItem("token");

      const res = await API.get(`/jobs/applicants/${job._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setApplicants(
        Array.isArray(res.data.applicants) ? res.data.applicants : [],
      );
    } catch (err) {
      setApplicantError(
        err.response?.data?.message || "Unable to load applicants.",
      );
    } finally {
      setApplicantsLoading(false);
    }
  };

  // Update Application Status
  const handleStatusChange = (applicationId, status) => {
    setStatusDrafts((previous) => ({
      ...previous,
      [applicationId]: status,
    }));

    setStatusMessage("");
  };

  const updateApplicationStatus = async (application) => {
    const applicationId = application._id;
    const newStatus = statusDrafts[applicationId];

    if (!newStatus || newStatus === application.status) {
      return;
    }

    try {
      setStatusSavingId(applicationId);
      setStatusMessage("");
      setApplicantError("");

      const token = localStorage.getItem("token");

      const res = await API.patch(
        `/jobs/applications/${applicationId}/status`,
        {
          status: newStatus,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Update the applicant list without reloading the page
      setApplicants((previous) =>
        previous.map((item) =>
          item.application?._id === applicationId
            ? {
                ...item,
                application: {
                  ...item.application,
                  status: res.data.application.status,
                },
              }
            : item,
        ),
      );

      setStatusDrafts((previous) => ({
        ...previous,
        [applicationId]: res.data.application.status,
      }));

      setStatusMessage("Application status updated successfully.");
    } catch (err) {
      setApplicantError(
        err.response?.data?.message || "Unable to update application status.",
      );
    } finally {
      setStatusSavingId("");
    }
  };

  // Extract error message from a failed file response
  const getResumeError = async (err) => {
    const data = err.response?.data;

    if (data instanceof Blob) {
      try {
        const errorData = JSON.parse(await data.text());
        return errorData.message || "Unable to access resume.";
      } catch {
        return "Unable to access resume.";
      }
    }

    return data?.message || "Unable to access resume.";
  };

  // View Applicant Resume
  const handleViewResume = async (resume) => {
    if (!selectedJobId || !resume?._id) return;

    const newTab = window.open("", "_blank");

    if (!newTab) {
      alert("Please allow pop-ups to view the resume.");
      return;
    }

    try {
      setResumeAction(`${resume._id}-view`);

      const token = localStorage.getItem("token");

      const response = await API.get(
        `/resume/${selectedJobId}/${resume._id}/view`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      const fileURL = window.URL.createObjectURL(response.data);

      newTab.location.href = fileURL;

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 60000);
    } catch (err) {
      newTab.close();
      alert(await getResumeError(err));
    } finally {
      setResumeAction("");
    }
  };

  // Download Applicant Resume
  const handleDownloadResume = async (resume) => {
    if (!selectedJobId || !resume?._id) return;

    try {
      setResumeAction(`${resume._id}-download`);

      const token = localStorage.getItem("token");

      const response = await API.get(
        `/resume/${selectedJobId}/${resume._id}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      const fileURL = window.URL.createObjectURL(response.data);

      const link = document.createElement("a");
      link.href = fileURL;
      link.download = resume.fileName || "resume.pdf";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 1000);
    } catch (err) {
      alert(await getResumeError(err));
    } finally {
      setResumeAction("");
    }
  };

  const selectedJob = jobs.find((job) => job._id === selectedJobId);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-700";

      case "Shortlisted":
        return "bg-blue-100 text-blue-700";

      case "Under Review":
        return "bg-purple-100 text-purple-700";

      case "Rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <section className="mb-10">
          <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
            Recruiter Workspace
          </span>

          <h1 className="mt-5 text-3xl font-bold text-slate-900 sm:text-4xl">
            Manage Applicants
          </h1>

          <p className="mt-3 text-slate-500">
            Select one of your published jobs to view and manage its applicants.
          </p>
        </section>

        {/* Job Listings */}
        <section>
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Your Posted Jobs
          </h2>

          {loading && (
            <p className="py-10 text-center text-slate-500">
              Loading your jobs...
            </p>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
              {error}
              <button
                onClick={fetchJobs}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && jobs.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <h3 className="text-xl font-bold text-slate-800">
                No jobs posted yet
              </h3>

              <p className="mt-2 text-slate-500">
                Create a job listing to start receiving applications.
              </p>
            </div>
          )}

          {!loading && !error && jobs.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {jobs.map((job) => (
                <article
                  key={job._id}
                  className={`rounded-2xl border bg-white p-6 shadow-sm transition ${
                    selectedJobId === job._id
                      ? "border-indigo-500 ring-2 ring-indigo-100"
                      : "border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <h3 className="text-xl font-bold text-slate-900">
                    {job.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">{job.company}</p>

                  <p className="mt-4 text-xs text-slate-400">
                    Job ID: {job._id}
                  </p>

                  <button
                    onClick={() => fetchApplicants(job)}
                    disabled={applicantsLoading}
                    className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {applicantsLoading && selectedJobId === job._id
                      ? "Loading Applicants..."
                      : "View Applicants"}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Applicants Section */}
        {selectedJobId && (
          <section className="mt-12">
            <div className="mb-6 border-b border-slate-200 pb-5">
              <h2 className="text-2xl font-bold text-slate-900">Applicants</h2>

              {selectedJob && (
                <p className="mt-2 text-slate-500">
                  Applications for {selectedJob.title} at {selectedJob.company}
                </p>
              )}
            </div>

            {applicantsLoading && (
              <p className="py-10 text-center text-slate-500">
                Fetching applicants...
              </p>
            )}

            {!applicantsLoading && applicantError && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                {applicantError}
              </div>
            )}

            {!applicantsLoading && statusMessage && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
                {statusMessage}
              </div>
            )}

            {!applicantsLoading &&
              !applicantError &&
              applicants.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <h3 className="text-xl font-bold text-slate-800">
                    No applications yet
                  </h3>

                  <p className="mt-2 text-slate-500">
                    Applicants will appear here when candidates apply for this
                    job.
                  </p>
                </div>
              )}

            {!applicantsLoading && !applicantError && applicants.length > 0 && (
              <div className="space-y-5">
                <div className="rounded-xl bg-indigo-50 p-4 font-semibold text-indigo-800">
                  Total Applicants: {applicants.length}
                </div>

                {applicants.map((item) => {
                  const application = item.application;
                  const applicant = application?.userId;
                  const resume = item.resume;

                  const currentStatus = application.status || "Pending";

                  const selectedStatus =
                    statusDrafts[application._id] ?? currentStatus;

                  const statusChanged = selectedStatus !== currentStatus;

                  return (
                    <article
                      key={application._id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            {applicant?.name || "User information unavailable"}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            {applicant?.email || "Email unavailable"}
                          </p>
                        </div>

                        <span
                          className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${getStatusStyle(currentStatus)}`}
                        >
                          {currentStatus}
                        </span>
                      </div>

                      <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5 text-sm text-slate-600 sm:flex-row sm:justify-between">
                        <p>Applied: {formatDate(application.createdAt)}</p>

                        <p>
                          Resume:{" "}
                          <span className="font-semibold text-slate-800">
                            {resume?.fileName || "Not uploaded"}
                          </span>
                        </p>
                      </div>

                      {/* Application Status Management */}
                      <div className="mt-5 border-t border-slate-100 pt-5">
                        <h4 className="mb-3 text-sm font-bold text-slate-800">
                          Update Application Status
                        </h4>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                          <select
                            value={selectedStatus}
                            onChange={(e) =>
                              handleStatusChange(
                                application._id,
                                e.target.value,
                              )
                            }
                            disabled={statusSavingId !== ""}
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-64"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Rejected">Rejected</option>
                          </select>

                          <button
                            onClick={() => updateApplicationStatus(application)}
                            disabled={!statusChanged || statusSavingId !== ""}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {statusSavingId === application._id
                              ? "Saving..."
                              : "Save Status"}
                          </button>
                        </div>
                      </div>

                      {/* Resume Actions */}
                      {resume?._id && (
                        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                          <button
                            onClick={() => handleViewResume(resume)}
                            disabled={resumeAction !== ""}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {resumeAction === `${resume._id}-view`
                              ? "Opening..."
                              : "View Resume"}
                          </button>

                          <button
                            onClick={() => handleDownloadResume(resume)}
                            disabled={resumeAction !== ""}
                            className="rounded-lg border border-indigo-600 px-5 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {resumeAction === `${resume._id}-download`
                              ? "Downloading..."
                              : "Download Resume"}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Footer */}
        <footer className="mt-16 w-full rounded-t-3xl bg-slate-950 text-slate-300 shadow-2xl">
          <div className="w-full px-8 py-14 sm:px-12 lg:px-20">
            <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
              {/* Developer Information */}
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-white">
                  Pawan Kumar<span className="text-indigo-500">.</span>
                </h2>

                <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
                  Backend Developer | Python | Django | Flask | REST APIs |
                  MongoDB | MERN Full Stack
                </p>

                <p className="mt-4 max-w-md text-sm leading-7 text-slate-500">
                  Passionate about building scalable applications and solving
                  real-world problems through technology.
                </p>
              </div>

              {/* Social Links */}
              <div>
                <h3 className="mb-6 text-lg font-semibold text-white">
                  Connect With Me
                </h3>

                <div className="flex flex-col gap-4 text-sm">
                  <a
                    href="https://github.com/PawanKumaCode"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit transition hover:translate-x-1 hover:text-indigo-400"
                  >
                    GitHub →
                  </a>

                  <a
                    href="https://www.linkedin.com/in/pawankumardev01/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit transition hover:translate-x-1 hover:text-indigo-400"
                  >
                    LinkedIn →
                  </a>

                  <a
                    href="https://leetcode.com/u/pawankumacode/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit transition hover:translate-x-1 hover:text-indigo-400"
                  >
                    LeetCode →
                  </a>

                  <a
                    href="https://www.hackerrank.com/profile/pavank12500"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit transition hover:translate-x-1 hover:text-indigo-400"
                  >
                    HackerRank →
                  </a>
                </div>
              </div>

              {/* Project Information */}
              <div>
                <h3 className="mb-6 text-lg font-semibold text-white">
                  About This Project
                </h3>

                <p className="max-w-md text-sm leading-7 text-slate-400">
                  Cloud-Based Job Portal connects job seekers with recruiters
                  through job listings, applications, and resume management.
                </p>

                <div className="mt-5 inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-medium text-indigo-300">
                  MERN Stack · AWS Cloud Deployment
                </div>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="mt-14 border-t border-slate-800 pt-7">
              <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row">
                <p className="text-sm text-slate-500">
                  © {new Date().getFullYear()} Pawan Kumar. All Rights Reserved.
                </p>

                <p className="text-sm text-slate-500">
                  Designed & Developed by
                  <span className="ml-1 font-semibold text-indigo-400">
                    Pawan Kumar
                  </span>
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}

export default Applicants;
