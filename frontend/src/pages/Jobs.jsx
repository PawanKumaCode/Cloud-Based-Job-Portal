import { useCallback, useEffect, useMemo, useState } from "react";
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

  // Search and filter values
  const [filters, setFilters] = useState({
    search: "",
    location: "",
    jobType: "",
    experienceLevel: "",
    minSalary: "",
    maxSalary: "",
  });

  const [sortBy, setSortBy] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyingId, setApplyingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Update individual filter values
  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));
  };

  // Fetch jobs using backend filters
  const fetchJobs = useCallback(async (currentFilters) => {
    try {
      setLoading(true);
      setError("");

      const minSalary = currentFilters.minSalary;
      const maxSalary = currentFilters.maxSalary;

      // Validate salary range before sending request
      if (
        minSalary !== "" &&
        maxSalary !== "" &&
        Number(minSalary) > Number(maxSalary)
      ) {
        setError("Minimum salary cannot exceed maximum salary.");
        setJobs([]);
        return;
      }

      const params = Object.fromEntries(
        Object.entries(currentFilters)
          .filter(([, value]) => value !== "")
          .map(([key, value]) => [
            key,
            typeof value === "string" ? value.trim() : value,
          ])
          .filter(([, value]) => value !== ""),
      );

      const res = await API.get("/jobs", { params });

      setJobs(Array.isArray(res.data.jobs) ? res.data.jobs : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load jobs. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Automatically apply filters after a short delay
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs(filters);
    }, 350);

    return () => clearTimeout(timer);
  }, [filters, fetchJobs]);

  // Fetch previously submitted applications
  const fetchMyApplications = useCallback(async () => {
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
  }, [token]);

  useEffect(() => {
    if (token && role !== "recruiter") {
      fetchMyApplications();
    }
  }, [token, role, fetchMyApplications]);

  // Sorting
  const filteredJobs = useMemo(() => {
    return [...jobs].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      if (sortBy === "oldest") {
        return dateA - dateB;
      }

      if (sortBy === "salary-high") {
        return Number(b.salary || 0) - Number(a.salary || 0);
      }

      if (sortBy === "salary-low") {
        return Number(a.salary || 0) - Number(b.salary || 0);
      }

      return dateB - dateA;
    });
  }, [jobs, sortBy]);

  // Reset all filters
  const resetFilters = () => {
    setFilters({
      search: "",
      location: "",
      jobType: "",
      experienceLevel: "",
      minSalary: "",
      maxSalary: "",
    });

    setSortBy("newest");
    setFeedback(null);
  };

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
          {/* Search */}

          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search job title, company or description..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          {/* Location, Job Type and Experience */}

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Location
              </label>

              <div className="relative">
                <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  name="location"
                  value={filters.location}
                  onChange={handleFilterChange}
                  placeholder="e.g. Lucknow, Remote"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Job Type
              </label>

              <select
                name="jobType"
                value={filters.jobType}
                onChange={handleFilterChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="">All Job Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Experience Level
              </label>

              <select
                name="experienceLevel"
                value={filters.experienceLevel}
                onChange={handleFilterChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="">All Experience Levels</option>
                <option value="Entry-level">Entry-level</option>
                <option value="Mid-level">Mid-level</option>
                <option value="Senior">Senior</option>
              </select>
            </div>
          </div>

          {/* Salary Range */}

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Salary Range (Annual INR)
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="number"
                name="minSalary"
                value={filters.minSalary}
                onChange={handleFilterChange}
                placeholder="Minimum Salary"
                min="0"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />

              <input
                type="number"
                name="maxSalary"
                value={filters.maxSalary}
                onChange={handleFilterChange}
                placeholder="Maximum Salary"
                min="0"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>
          </div>

          {/* Sorting */}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Sort By
              </label>

              <div className="relative">
                <FaFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="salary-high">Highest Salary</option>
                  <option value="salary-low">Lowest Salary</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results and Reset */}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-900">
                {filteredJobs.length}
              </span>{" "}
              matching jobs
            </p>

            <button
              onClick={resetFilters}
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
              Finding matching opportunities...
            </p>
          </div>
        )}

        {/* Error */}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <p className="font-semibold text-red-600">{error}</p>

            <button
              onClick={() => fetchJobs(filters)}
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

                  {/* Job Description */}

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

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {job.jobType || "Full-time"}
                      </span>

                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                        {job.experienceLevel || "Entry-level"}
                      </span>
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
              There are currently no jobs matching your selected filters. Try
              changing your search criteria.
            </p>

            <button
              onClick={resetFilters}
              className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Clear All Filters
            </button>
          </section>
        )}
      </div>
    </main>
  );
}

export default Jobs;
