import { Link } from "react-router-dom";

import { FaPlusCircle, FaBriefcase, FaUsers, FaFilePdf } from "react-icons/fa";

function RecruiterDashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-3">
          Recruiter Dashboard
        </h1>

        <p className="text-center text-gray-600 mb-10">
          Manage jobs, applicants, and resumes from one place.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            to="/create-job"
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition"
          >
            <FaPlusCircle size={40} className="text-blue-600 mb-4" />

            <h2 className="text-2xl font-bold">Create Job</h2>

            <p className="text-gray-600 mt-2">Post a new job</p>
          </Link>

          <Link
            to="/my-jobs"
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition"
          >
            <FaBriefcase size={40} className="text-green-600 mb-4" />

            <h2 className="text-2xl font-bold">My Jobs</h2>

            <p className="text-gray-600 mt-2">View your jobs</p>
          </Link>

          <Link
            to="/applicants"
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition"
          >
            <FaUsers size={40} className="text-purple-600 mb-4" />

            <h2 className="text-2xl font-bold">Applicants</h2>

            <p className="text-gray-600 mt-2">Review candidates</p>
          </Link>

          <Link
            to="/resumes"
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition"
          >
            <FaFilePdf size={40} className="text-red-600 mb-4" />

            <h2 className="text-2xl font-bold">Resumes</h2>

            <p className="text-gray-600 mt-2">View uploaded resumes</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RecruiterDashboard;
