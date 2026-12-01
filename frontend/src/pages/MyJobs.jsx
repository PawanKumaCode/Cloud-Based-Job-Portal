import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

import {
  FaBriefcase,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaSearch,
  FaBuilding,
  FaTrash,
  FaPlus,
  FaClock,
  FaArrowRight,
  FaRedo,
} from "react-icons/fa";

function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState("");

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

  const deleteJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setDeletingId(jobId);
      setFeedback("");

      const token = localStorage.getItem("token");

      await API.delete(`/jobs/${jobId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setJobs((previousJobs) =>
        previousJobs.filter((job) => job._id !== jobId),
      );

      setFeedback("Job deleted successfully.");
    } catch (err) {
      setFeedback(
        err.response?.data?.message ||
          "Unable to delete this job. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Page Heading */}

        <section className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
              <FaBriefcase />
              Recruiter workspace
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Manage your job listings
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              View, manage and organize the opportunities you have published on
              JobPortal.
            </p>
          </div>

          <Link
            to="/create-job"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700"
          >
            <FaPlus />
            Create New Job
          </Link>
        </section>

        {/* Job Count */}

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FaBriefcase className="text-2xl" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Published Jobs
              </p>

              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                {jobs.length}
              </h2>
            </div>
          </div>
        </section>

        {/* Search and Sorting */}

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="grid gap-4 md:grid-cols-[1fr_230px]">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your jobs..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-900">
                {filteredJobs.length}
              </span>{" "}
              of {jobs.length} jobs
            </p>

            <button
              onClick={() => {
                setSearch("");
                setSortBy("newest");
                setFeedback("");
              }}
              className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <FaRedo />
              Reset
            </button>
          </div>
        </section>

        {/* Feedback */}

        {feedback && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-700"
          >
            {feedback}
          </div>
        )}

        {/* Loading */}

        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

            <p className="mt-5 text-sm font-medium text-slate-500">
              Loading your job listings...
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

        {/* Job Cards */}

        {!loading && !error && filteredJobs.length > 0 && (
          <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredJobs.map((job) => (
              <article
                key={job._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/70"
              >
                {/* Header */}

                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <FaBriefcase className="text-xl" />
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    Published
                  </span>
                </div>

                {/* Job Information */}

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

                {/* Job Details */}

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <FaMapMarkerAlt className="text-rose-500" />
                    {job.location}
                  </div>

                  <div className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                    <FaMoneyBillWave className="text-emerald-600" />
                    {formatSalary(job.salary)}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <FaClock />
                    Posted {formatDate(job.createdAt)}
                  </div>
                </div>

                {/* Delete Button */}

                <button
                  onClick={() => deleteJob(job._id)}
                  disabled={deletingId === job._id}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3.5 text-sm font-semibold text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FaTrash />

                  {deletingId === job._id ? "Deleting..." : "Delete Job"}
                </button>
              </article>
            ))}
          </section>
        )}

        {/* Empty State */}

        {!loading && !error && filteredJobs.length === 0 && (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <FaBriefcase className="text-2xl" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-900">
              {jobs.length === 0
                ? "You haven't posted any jobs yet"
                : "No matching jobs found"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500">
              {jobs.length === 0
                ? "Create your first job listing and start connecting with potential candidates."
                : "Try changing your search keywords to find your job listings."}
            </p>

            {jobs.length === 0 ? (
              <Link
                to="/create-job"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <FaPlus />
                Create Your First Job
                <FaArrowRight />
              </Link>
            ) : (
              <button
                onClick={() => setSearch("")}
                className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Clear Search
              </button>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default MyJobs;
