import { useState } from "react";
import API from "../services/api";

import { FaCloudUploadAlt, FaFilePdf } from "react-icons/fa";

function UploadResume() {
  const [file, setFile] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("resume", file);

    try {
      const token = localStorage.getItem("token");

      const res = await API.post("/resume/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert(res.data.message);
    } catch (error) {
      console.log(error);

      alert("Upload Failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex justify-center items-center">
      <div className="bg-white w-[500px] p-10 rounded-2xl shadow-xl">
        <div className="flex justify-center mb-5">
          <FaCloudUploadAlt size={70} className="text-blue-600" />
        </div>

        <h1 className="text-4xl font-bold text-center mb-3">Upload Resume</h1>

        <p className="text-center text-gray-600 mb-8">
          Upload your latest resume in PDF format.
        </p>

        <form onSubmit={handleUpload}>
          <label className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 transition">
            <FaFilePdf size={40} className="text-red-500 mb-4" />

            <span className="text-gray-600">Select Resume PDF</span>

            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </label>

          {file && (
            <p className="mt-4 text-center text-green-600">
              Selected: {file.name}
            </p>
          )}

          <button
            type="submit"
            className="w-full mt-8 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition"
          >
            Upload Resume
          </button>
        </form>
      </div>
    </div>
  );
}

export default UploadResume;
