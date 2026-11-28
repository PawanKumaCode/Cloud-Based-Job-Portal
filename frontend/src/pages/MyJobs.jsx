import { useEffect, useState } from "react";
import API from "../services/api";

import { FaBriefcase, FaMapMarkerAlt, FaMoneyBillWave } from "react-icons/fa";

function MyJobs() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);
  const deleteJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?",
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      await API.delete(`/jobs/${jobId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Job deleted successfully!");

      fetchJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete job");
    }
  };
  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await API.get("/jobs/recruiter-jobs", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setJobs(res.data.jobs);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-3">My Jobs</h1>

        <p className="text-center text-gray-600 mb-10">
          Manage all jobs posted by you.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition"
            >
              <div className="flex items-center gap-3 mb-4">
                <FaBriefcase size={30} className="text-blue-600" />

                <h2 className="text-2xl font-bold">{job.title}</h2>
              </div>

              <p className="text-lg text-gray-600">{job.company}</p>
              <div className="mt-4">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Job Description
                </h3>

                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                  {job.description || "No description available."}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <p className="flex items-center gap-2">
                  <FaMapMarkerAlt />
                  {job.location}
                </p>

                <p className="flex items-center gap-2">
                  <FaMoneyBillWave />₹{job.salary}
                </p>
              </div>
              <button
                onClick={() => deleteJob(job._id)}
                className="w-full mt-6 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition"
              >
                Delete Job
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MyJobs;
