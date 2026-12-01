import { Link } from "react-router-dom";
import {
  FaPlusCircle,
  FaBriefcase,
  FaUsers,
  FaFilePdf,
  FaArrowRight,
  FaBullhorn,
  FaBuilding,
} from "react-icons/fa";

function RecruiterDashboard() {
  const features = [
    {
      title: "Create a Job",
      description:
        "Publish a new job opening and reach candidates looking for opportunities.",
      link: "/create-job",
      icon: FaPlusCircle,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      label: "Post a new job",
    },
    {
      title: "My Jobs",
      description:
        "View and manage the job listings you have created on the platform.",
      link: "/my-jobs",
      icon: FaBriefcase,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      label: "Manage listings",
    },
    {
      title: "Applicants",
      description:
        "Review candidates who have applied for your published job openings.",
      link: "/applicants",
      icon: FaUsers,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      label: "Review candidates",
    },
    {
      title: "Resumes",
      description:
        "Access the resume management section to review candidate documents.",
      link: "/resumes",
      icon: FaFilePdf,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      label: "Manage resumes",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Welcome Banner */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-800 px-7 py-10 text-white shadow-xl shadow-indigo-100 sm:px-12 sm:py-14">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-indigo-100">
              <FaBuilding />
              Recruiter workspace
            </div>

            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Find the right talent.
              <br />
              Build your team.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
              Manage job postings, review applicants, and organize your
              recruitment activities from one central workspace.
            </p>

            <Link
              to="/create-job"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-indigo-800 transition hover:bg-indigo-50"
            >
              <FaPlusCircle />
              Create New Job
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-16 -top-20 hidden h-80 w-80 rounded-full border-[45px] border-white/5 lg:block" />

          <div className="pointer-events-none absolute -bottom-32 right-40 hidden h-72 w-72 rounded-full bg-white/5 lg:block" />
        </section>

        {/* Dashboard Heading */}

        <section className="mt-12">
          <div className="mb-7">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Recruitment management
            </p>

            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Your recruiting workspace
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage your hiring activities from one place.
            </p>
          </div>

          {/* Feature Cards */}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <Link
                  to={feature.link}
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/70"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${feature.iconBg}`}
                    >
                      <Icon className={`text-2xl ${feature.iconColor}`} />
                    </div>

                    <FaArrowRight className="mt-2 text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                  </div>

                  <h3 className="mt-7 text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 min-h-20 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>

                  <div className="mt-5 border-t border-slate-100 pt-5">
                    <span className="text-sm font-semibold text-indigo-600">
                      {feature.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recruitment Information */}

        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <FaBullhorn className="text-xl" />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Ready to find your next team member?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Create a job listing and start connecting with potential
                  candidates.
                </p>
              </div>
            </div>

            <Link
              to="/create-job"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Post a Job
              <FaArrowRight />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default RecruiterDashboard;
