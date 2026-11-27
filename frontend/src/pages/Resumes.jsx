import { FaFilePdf } from "react-icons/fa";

function Resumes() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-red-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-3">Resumes</h1>

        <p className="text-center text-gray-600 mb-10">
          View uploaded candidate resumes.
        </p>

        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="flex items-center gap-4">
            <FaFilePdf size={40} className="text-red-500" />

            <div>
              <h2 className="text-xl font-bold">Uploaded Resumes</h2>

              <p className="text-gray-600">
                Resume integration with recruiter dashboard will be connected
                next.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Resumes;
