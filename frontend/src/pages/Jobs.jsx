import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

import {
  FaBriefcase,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaSearch,
  FaBuilding,
  FaArrowRight,
  FaClock,
  FaFilter,
  FaRedo,
  FaCheck,
} from "react-icons/fa";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyingId, setApplyingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Fetch all available jobs
  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/jobs");

      setJobs(Array.isArray(res.data.jobs) ? res.data.jobs : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load jobs. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch previously submitted applications
  const fetchMyApplications = async () => {
    try {
      const res = await API.get("/jobs/my-applications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const applications = Array.isArray(res.data.applications)
        ? res.data.applications
        : [];

      const appliedIds = applications
        .map((application) => {
          const job = application.jobId;

          // Supports both populated and unpopulated job references
          return typeof job === "object" && job !== null ? job._id : job;
        })
        .filter(Boolean)
        .map(String);

      setAppliedJobIds(new Set(appliedIds));
    } catch (err) {
      console.error("Unable to fetch application history:", err);

      setFeedback({
        type: "error",
        message:
          "Unable to load your application history. Please refresh the page.",
      });
    }
  };

  useEffect(() => {
    fetchJobs();

    if (token && role !== "recruiter") {
      fetchMyApplications();
    }
  }, []);

  // Search and sorting
  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company,
        job.location,
        job.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });

    return [...result].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      if (sortBy === "oldest") return dateA - dateB;

      if (sortBy === "salary-high") {
        return Number(b.salary || 0) - Number(a.salary || 0);
      }

      if (sortBy === "salary-low") {
        return Number(a.salary || 0) - Number(b.salary || 0);
      }

      return dateB - dateA;
    });
  }, [jobs, search, sortBy]);

  const formatSalary = (salary) => {
    const amount = Number(salary);

    if (!Number.isFinite(amount)) return "Not specified";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date) => {
    if (!date) return "Recently posted";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently posted";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Apply for a job
  const applyJob = async (jobId) => {
    if (!token) {
      setFeedback({
        type: "error",
        message: "Please sign in before applying for a job.",
      });
      return;
    }

    if (role === "recruiter") {
      setFeedback({
        type: "error",
        message: "Recruiter accounts cannot apply for jobs.",
      });
      return;
    }

    if (appliedJobIds.has(String(jobId))) {
      return;
    }

    try {
      setApplyingId(jobId);
      setFeedback(null);

      await API.post(
        "/jobs/apply",
        { jobId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Update the button immediately
      setAppliedJobIds((previousIds) => {
        const updatedIds = new Set(previousIds);
        updatedIds.add(String(jobId));
        return updatedIds;
      });

      setFeedback({
        type: "success",
        message: "Application submitted successfully!",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to submit your application. Please try again.",
      });
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Page Heading */}

        <section className="mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
            <FaBriefcase />
            Career opportunities
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Find your next opportunity
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
            Explore available positions, discover companies and find
            opportunities that match your career goals.
          </p>
        </section>

        {/* Search and Filters */}

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="grid gap-4 md:grid-cols-[1fr_230px]">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search job title, company or location..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <div className="relative">
              <FaFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="salary-high">Highest Salary</option>
                <option value="salary-low">Lowest Salary</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-900">
                {filteredJobs.length}
              </span>{" "}
              of {jobs.length} available jobs
            </p>

            <button
              onClick={() => {
                setSearch("");
                setSortBy("newest");
                setFeedback(null);
              }}
              className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <FaRedo />
              Reset filters
            </button>
          </div>
        </section>

        {/* Feedback */}

        {feedback && (
          <div
            role="status"
            className={`mb-6 rounded-xl border px-5 py-4 text-sm font-medium ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Loading */}

        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

            <p className="mt-5 text-sm font-medium text-slate-500">
              Finding available opportunities...
            </p>
          </div>
        )}

        {/* Error */}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <p className="font-semibold text-red-600">{error}</p>

            <button
              onClick={fetchJobs}
              className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Job Listings */}

        {!loading && !error && filteredJobs.length > 0 && (
          <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredJobs.map((job) => {
              const alreadyApplied = appliedJobIds.has(String(job._id));

              return (
                <article
                  key={job._id}
                  className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/70"
                >
                  {/* Job Header */}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <FaBriefcase className="text-xl" />
                    </div>

                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      Open Position
                    </span>
                  </div>

                  {/* Job Details */}

                  <div className="mt-5">
                    <h2 className="text-xl font-bold leading-snug text-slate-900">
                      {job.title}
                    </h2>

                    <div className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-500">
                      <FaBuilding className="text-indigo-500" />
                      {job.company}
                    </div>
                  </div>

                  {/* Description */}

                  <div className="mt-5 flex-1">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      Job Description
                    </h3>

                    <p className="max-h-32 overflow-hidden whitespace-pre-line text-sm leading-7 text-slate-600">
                      {job.description || "No description available."}
                    </p>
                  </div>

                  {/* Job Information */}

                  <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <FaMapMarkerAlt className="shrink-0 text-rose-500" />
                      <span>{job.location}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                      <FaMoneyBillWave className="shrink-0 text-emerald-600" />
                      <span>{formatSalary(job.salary)}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <FaClock />
                      <span>Posted {formatDate(job.createdAt)}</span>
                    </div>
                  </div>

                  {/* Apply Button */}

                  <div className="mt-6">
                    {role === "recruiter" ? (
                      <button
                        disabled
                        className="w-full rounded-xl bg-slate-100 py-3.5 text-sm font-semibold text-slate-400"
                      >
                        Recruiter Account
                      </button>
                    ) : !token ? (
                      <Link
                        to="/"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        Sign In to Apply
                        <FaArrowRight />
                      </Link>
                    ) : alreadyApplied ? (
                      <button
                        disabled
                        className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-3.5 text-sm font-semibold text-emerald-700"
                      >
                        <FaCheck />
                        Applied
                      </button>
                    ) : (
                      <button
                        onClick={() => applyJob(job._id)}
                        disabled={applyingId === job._id}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {applyingId === job._id ? "Submitting..." : "Apply Now"}

                        {applyingId !== job._id && <FaArrowRight />}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Empty State */}

        {!loading && !error && filteredJobs.length === 0 && (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <FaSearch className="text-2xl" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-900">
              No jobs found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500">
              {jobs.length === 0
                ? "There are currently no job openings available. Please check again later."
                : "Try changing your search keywords or resetting your filters."}
            </p>

            <button
              onClick={() => setSearch("")}
              className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Clear Search
            </button>
          </section>
        )}
      </div>
    </main>
  );
}

export default Jobs;
