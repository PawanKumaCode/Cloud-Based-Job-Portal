import { useState } from "react";

function Applicants() {
  const [jobId, setJobId] = useState("");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-purple-100 p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-3">Applicants</h1>

        <p className="text-center text-gray-600 mb-10">
          View candidates who applied to your jobs.
        </p>

        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <label className="font-semibold">Enter Job ID</label>

          <input
            type="text"
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            placeholder="Paste Job ID"
            className="w-full mt-2 p-3 border rounded-xl"
          />

          <button className="w-full mt-5 bg-blue-600 text-white py-3 rounded-xl">
            Search Applicants
          </button>
        </div>
      </div>
    </div>
  );
}

export default Applicants;
