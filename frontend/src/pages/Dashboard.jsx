import { Link } from "react-router-dom";
import {
  FaBriefcase,
  FaFileAlt,
  FaUpload,
  FaArrowRight,
  FaSearch,
  FaRegCompass,
  FaUserCircle,
} from "react-icons/fa";

function Dashboard() {
  const features = [
    {
      title: "Explore Jobs",
      description:
        "Discover job opportunities that match your skills and career goals.",
      link: "/jobs",
      icon: FaBriefcase,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      label: "Find opportunities",
    },
    {
      title: "My Applications",
      description:
        "Keep track of the jobs you've applied for and monitor your progress.",
      link: "/applications",
      icon: FaFileAlt,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      label: "Track applications",
    },
    {
      title: "My Resume",
      description:
        "Upload and manage your resume to present your professional profile.",
      link: "/upload-resume",
      icon: FaUpload,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
      label: "Manage resume",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Welcome Section */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 to-indigo-900 px-7 py-10 text-white shadow-xl shadow-indigo-100 sm:px-12 sm:py-14">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-indigo-100">
              <FaRegCompass />
              Your career workspace
            </div>

            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Welcome to your
              <br />
              professional journey.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
              Explore opportunities, manage your applications, and keep your
              professional profile ready for your next career move.
            </p>

            <Link
              to="/jobs"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
            >
              Explore Jobs
              <FaArrowRight />
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-16 -top-20 hidden h-80 w-80 rounded-full border-[45px] border-white/5 lg:block" />

          <div className="pointer-events-none absolute -bottom-32 right-40 hidden h-72 w-72 rounded-full bg-white/5 lg:block" />
        </section>

        {/* Section Heading */}

        <section className="mt-12">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                Your workspace
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                Manage your career
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Everything you need to move forward.
              </p>
            </div>
          </div>

          {/* Feature Cards */}

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <Link
                  to={feature.link}
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/70"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${feature.iconBg}`}
                    >
                      <Icon className={`text-2xl ${feature.iconColor}`} />
                    </div>

                    <FaArrowRight className="mt-2 text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 min-h-14 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>

                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <span className="text-sm font-semibold text-indigo-600">
                      {feature.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Career Tip */}

        <section className="mt-10 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                <FaUserCircle className="text-2xl" />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Keep your profile up to date
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  An updated resume helps you present your skills and experience
                  when applying for opportunities.
                </p>
              </div>
            </div>

            <Link
              to="/upload-resume"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Update Resume
              <FaArrowRight />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
