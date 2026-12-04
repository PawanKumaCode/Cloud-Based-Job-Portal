import { useEffect, useState } from "react";
import API from "../services/api";

import {
  FaBriefcase,
  FaBuilding,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaCalendarAlt,
  FaClipboardList,
  FaRedo,
} from "react-icons/fa";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const res = await API.get("/jobs/my-applications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setApplications(
        Array.isArray(res.data.applications) ? res.data.applications : [],
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your applications. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatusStyle = (status) => {
    const styles = {
      Pending: "bg-amber-50 text-amber-700 border-amber-200",
      "Under Review": "bg-blue-50 text-blue-700 border-blue-200",
      Shortlisted: "bg-purple-50 text-purple-700 border-purple-200",
      Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Rejected: "bg-red-50 text-red-700 border-red-200",
    };

    return styles[status] || "bg-slate-100 text-slate-600 border-slate-200";
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Page Heading */}

        <section className="mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
            <FaClipboardList />
            Application tracking
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            My Applications
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
            Track your submitted job applications and stay updated on your
            recruitment progress.
          </p>
        </section>

        {/* Application Summary */}

        {!loading && !error && (
          <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Applications
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {applications.length}
                </h2>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <FaBriefcase className="text-2xl" />
              </div>
            </div>
          </section>
        )}

        {/* Refresh Button */}

        <div className="mb-6 flex justify-end">
          <button
            onClick={fetchApplications}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600 disabled:opacity-50"
          >
            <FaRedo className={loading ? "animate-spin" : ""} />
            Refresh Applications
          </button>
        </div>

        {/* Loading State */}

        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

            <p className="mt-5 text-sm font-medium text-slate-500">
              Loading your applications...
            </p>
          </div>
        )}

        {/* Error State */}

        {!loading && error && (
          <section className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <p className="font-semibold text-red-600">{error}</p>

            <button
              onClick={fetchApplications}
              className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Try Again
            </button>
          </section>
        )}

        {/* Empty State */}

        {!loading && !error && applications.length === 0 && (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <FaClipboardList className="text-2xl" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-900">
              No Applications Yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500">
              You haven't applied for any jobs yet. Explore available
              opportunities and submit your first application.
            </p>

            <a
              href="/jobs"
              className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Explore Jobs
            </a>
          </section>
        )}

        {/* Applications List */}

        {!loading && !error && applications.length > 0 && (
          <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {applications.map((application) => {
              const job = application.jobId;

              return (
                <article
                  key={application._id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl"
                >
                  {/* Job Header */}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <FaBriefcase className="text-xl" />
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                        application.status,
                      )}`}
                    >
                      {application.status || "Pending"}
                    </span>
                  </div>

                  {/* Job Information */}

                  <div className="mt-5">
                    <h2 className="text-xl font-bold leading-snug text-slate-900">
                      {job?.title || "Job no longer available"}
                    </h2>

                    <div className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-500">
                      <FaBuilding className="text-indigo-500" />
                      {job?.company || "Company unavailable"}
                    </div>
                  </div>

                  {/* Job Details */}

                  <div className="mt-6 flex-1 space-y-4 border-t border-slate-100 pt-5">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <FaMapMarkerAlt className="text-rose-500" />
                      {job?.location || "Location unavailable"}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <FaMoneyBillWave className="text-emerald-600" />
                      {job?.salary != null
                        ? `₹ ${job.salary}`
                        : "Salary not specified"}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <FaCalendarAlt className="text-indigo-500" />
                      Applied on {formatDate(application.createdAt)}
                    </div>
                  </div>

                  {/* Application Status */}

                  <div className="mt-6 rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Application Status
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {application.status === "Pending" &&
                        "Your application has been submitted successfully."}

                      {application.status === "Under Review" &&
                        "The recruiter is currently reviewing your application."}

                      {application.status === "Shortlisted" &&
                        "Congratulations! You have been shortlisted."}

                      {application.status === "Accepted" &&
                        "Congratulations! Your application has been accepted."}

                      {application.status === "Rejected" &&
                        "Unfortunately, your application was not selected."}

                      {![
                        "Pending",
                        "Under Review",
                        "Shortlisted",
                        "Accepted",
                        "Rejected",
                      ].includes(application.status) &&
                        "Check your application for the latest update."}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

export default Applications;
