import { useState } from "react";
import API from "../services/api";

function CreateJob() {
  const initialFormData = {
    title: "",
    company: "",
    description: "",
    salary: "",
    location: "",
    jobType: "Full-time",
    experienceLevel: "Entry-level",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const token = localStorage.getItem("token");

      await API.post("/jobs", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Job Created Successfully");

      setFormData(initialFormData);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create job");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-blue-100 px-4 py-10">
      <div className="w-full max-w-[700px] rounded-2xl bg-white p-6 shadow-xl sm:p-10">
        <h1 className="mb-8 text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          Create New Job
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Job Title */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Job Title
            </label>

            <input
              type="text"
              name="title"
              placeholder="e.g. Python Developer"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Company */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Company
            </label>

            <input
              type="text"
              name="company"
              placeholder="Company Name"
              value={formData.company}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Job Description
            </label>

            <textarea
              name="description"
              placeholder="Describe the responsibilities and requirements..."
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
              className="w-full rounded-lg border border-slate-300 p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Salary and Location */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Annual Salary (INR)
              </label>

              <input
                type="number"
                name="salary"
                placeholder="e.g. 500000"
                value={formData.salary}
                onChange={handleChange}
                min="0"
                required
                className="w-full rounded-lg border border-slate-300 p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Location
              </label>

              <input
                type="text"
                name="location"
                placeholder="e.g. Lucknow / Remote"
                value={formData.location}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Job Type and Experience */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Job Type
              </label>

              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 bg-white p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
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
                value={formData.experienceLevel}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 bg-white p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="Entry-level">Entry-level</option>
                <option value="Mid-level">Mid-level</option>
                <option value="Senior">Senior</option>
              </select>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating Job..." : "Create Job"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateJob;
