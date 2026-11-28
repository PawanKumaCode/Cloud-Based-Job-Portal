import { useEffect, useState } from "react";
import API from "../services/api";

import { FaMapMarkerAlt, FaMoneyBillWave, FaBriefcase } from "react-icons/fa";

function Jobs() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await API.get("/jobs");
      setJobs(res.data.jobs);
    } catch (error) {
      console.log(error);
    }
  };

  const applyJob = async (jobId) => {
    try {
      const token = localStorage.getItem("token");

      await API.post(
        "/jobs/apply",
        { jobId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Applied Successfully");
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-3">Available Jobs</h1>

        <p className="text-center text-gray-600 mb-10">
          Find your dream opportunity and apply instantly.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition duration-300"
            >
              <div className="flex items-center gap-3 mb-4">
                <FaBriefcase className="text-blue-600" size={30} />

                <h2 className="text-2xl font-bold text-gray-800">
                  {job.title}
                </h2>
              </div>

              <p className="text-lg text-gray-600 font-medium">{job.company}</p>
              <div className="mt-4">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Job Description
                </h3>

                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                  {job.description || "No description available."}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <p className="flex items-center gap-2 text-gray-700">
                  <FaMapMarkerAlt className="text-red-500" />
                  {job.location}
                </p>

                <p className="flex items-center gap-2 text-gray-700">
                  <FaMoneyBillWave className="text-green-500" />₹ {job.salary}
                </p>
              </div>

              <button
                onClick={() => applyJob(job._id)}
                className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
              >
                Apply Now
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Jobs;
