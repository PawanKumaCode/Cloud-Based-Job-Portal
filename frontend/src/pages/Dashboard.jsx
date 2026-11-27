import { Link } from "react-router-dom";
import { FaBriefcase, FaFileAlt, FaUpload } from "react-icons/fa";

function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100 p-8">
      <h1 className="text-5xl font-bold mb-2">Welcome Back 👋</h1>

      <p className="text-gray-600 mb-10">
        Manage jobs, applications and resumes from one place.
      </p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <Link
          to="/jobs"
          className="bg-white p-8 rounded-2xl shadow hover:shadow-xl transition"
        >
          <FaBriefcase size={40} className="text-blue-600 mb-4" />

          <h2 className="text-2xl font-bold">Jobs</h2>

          <p className="text-gray-600">Browse Available Jobs</p>
        </Link>

        <Link
          to="/applications"
          className="bg-white p-8 rounded-2xl shadow hover:shadow-xl transition"
        >
          <FaFileAlt size={40} className="text-green-600 mb-4" />

          <h2 className="text-2xl font-bold">Applications</h2>

          <p className="text-gray-600">Track Your Applications</p>
        </Link>

        <Link
          to="/upload-resume"
          className="bg-white p-8 rounded-2xl shadow hover:shadow-xl transition"
        >
          <FaUpload size={40} className="text-purple-600 mb-4" />

          <h2 className="text-2xl font-bold">Resume</h2>

          <p className="text-gray-600">Upload & Manage Resume</p>
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
