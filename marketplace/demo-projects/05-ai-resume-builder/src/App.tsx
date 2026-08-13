import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Briefcase, GraduationCap, Wrench, Eye, Download, Plus, Trash2, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";
import ResumePreview from "./components/ResumePreview";
import type { ResumeData, WorkExperience, Education, Skill } from "./types/resume";
import { EMPTY_RESUME } from "./types/resume";

const STEPS = [
  { id: 1, label: "Personal Info", icon: User },
  { id: 2, label: "Experience", icon: Briefcase },
  { id: 3, label: "Education", icon: GraduationCap },
  { id: 4, label: "Skills", icon: Wrench },
  { id: 5, label: "Preview", icon: Eye },
];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export default function App() {
  const [step, setStep] = useState(1);
  const [resume, setResume] = useState<ResumeData>(EMPTY_RESUME);
  const [enhancing, setEnhancing] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // --- Personal Info handlers ---
  function updatePersonal(field: string, value: string) {
    setResume((r) => ({ ...r, personalInfo: { ...r.personalInfo, [field]: value } }));
  }

  // --- Experience handlers ---
  function addJob() {
    const job: WorkExperience = {
      id: uid(),
      company: "",
      title: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      bullets: ["", "", ""],
    };
    setResume((r) => ({ ...r, experience: [...r.experience, job] }));
  }

  function updateJob(id: string, field: string, value: unknown) {
    setResume((r) => ({
      ...r,
      experience: r.experience.map((j) => (j.id === id ? { ...j, [field]: value } : j)),
    }));
  }

  function updateBullet(jobId: string, idx: number, value: string) {
    setResume((r) => ({
      ...r,
      experience: r.experience.map((j) =>
        j.id === jobId
          ? { ...j, bullets: j.bullets.map((b, i) => (i === idx ? value : b)) }
          : j
      ),
    }));
  }

  function removeJob(id: string) {
    setResume((r) => ({ ...r, experience: r.experience.filter((j) => j.id !== id) }));
  }

  // --- Education handlers ---
  function addEdu() {
    const edu: Education = {
      id: uid(),
      institution: "",
      degree: "",
      field: "",
      startDate: "",
      endDate: "",
      gpa: "",
      honors: "",
    };
    setResume((r) => ({ ...r, education: [...r.education, edu] }));
  }

  function updateEdu(id: string, field: string, value: string) {
    setResume((r) => ({
      ...r,
      education: r.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  }

  function removeEdu(id: string) {
    setResume((r) => ({ ...r, education: r.education.filter((e) => e.id !== id) }));
  }

  // --- Skills handlers ---
  function addSkill() {
    const skill: Skill = { id: uid(), category: "", items: [] };
    setResume((r) => ({ ...r, skills: [...r.skills, skill] }));
  }

  function updateSkill(id: string, field: string, value: string) {
    setResume((r) => ({
      ...r,
      skills: r.skills.map((s) =>
        s.id === id
          ? { ...s, [field]: field === "items" ? value.split(",").map((i) => i.trim()) : value }
          : s
      ),
    }));
  }

  function removeSkill(id: string) {
    setResume((r) => ({ ...r, skills: r.skills.filter((s) => s.id !== id) }));
  }

  // --- AI Enhance ---
  async function enhanceSummary() {
    setEnhancing("summary");
    const info = resume.personalInfo;
    const expText = resume.experience
      .map((j) => `${j.title} at ${j.company}`)
      .join(", ");

    // Demo mode — in production, call your own API endpoint
    await new Promise((r) => setTimeout(r, 1500));
    const enhanced = `Results-driven ${info.jobTitle || "professional"} with a proven track record of delivering high-impact solutions. Experienced in ${expText || "driving business outcomes"}. Passionate about leveraging technology to solve complex problems and create measurable value. Known for strong collaboration skills and a growth mindset.`;
    updatePersonal("summary", enhanced);
    setEnhancing(null);
  }

  async function enhanceBullets(jobId: string) {
    setEnhancing(jobId);
    const job = resume.experience.find((j) => j.id === jobId);
    if (!job) { setEnhancing(null); return; }

    // Demo mode — in production, call your own API endpoint
    await new Promise((r) => setTimeout(r, 1500));
    const enhanced = [
      `Led cross-functional team of 5 to deliver ${job.title.toLowerCase()} initiatives 2 weeks ahead of schedule`,
      `Increased team productivity by 30% by implementing automated workflows and streamlined processes`,
      `Collaborated with stakeholders to define requirements, resulting in 95% client satisfaction score`,
    ];
    updateJob(jobId, "bullets", enhanced);
    setEnhancing(null);
  }

  // --- PDF Export ---
  async function exportPDF() {
    const element = document.getElementById("resume-preview");
    if (!element) return;

    // @ts-ignore — html2pdf loaded from CDN in production, or via npm
    const html2pdf = (await import("html2pdf.js")).default;
    html2pdf()
      .set({
        margin: 0,
        filename: `${resume.personalInfo.fullName || "resume"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(element)
      .save();
  }

  const inputClass =
    "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder-gray-500";
  const labelClass = "block text-xs font-medium text-gray-400 mb-1";

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Top bar */}
      <div className="border-b border-gray-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-indigo-400" />
          <span className="font-bold">AI Resume Builder</span>
        </div>
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg transition lg:hidden"
        >
          <Eye size={14} /> {showPreview ? "Hide Preview" : "Show Preview"}
        </button>
      </div>

      {/* Progress Steps */}
      <div className="border-b border-gray-800 px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-1">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1">
              <button
                onClick={() => setStep(s.id)}
                className={clsx(
                  "flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium transition whitespace-nowrap",
                  step === s.id
                    ? "bg-indigo-600 text-white"
                    : step > s.id
                    ? "text-indigo-400 hover:bg-gray-800"
                    : "text-gray-500 hover:bg-gray-800"
                )}
              >
                <s.icon size={13} />
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={clsx("flex-1 h-px mx-1", step > s.id ? "bg-indigo-600" : "bg-gray-800")} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Form */}
        <div className={clsx("w-full lg:w-1/2 overflow-y-auto p-6", showPreview && "hidden lg:block")}>
          <div className="max-w-lg mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {/* Step 1: Personal Info */}
                {step === 1 && (
                  <div className="space-y-4">
                    <h2 className="text-xl font-bold mb-4">Personal Information</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className={labelClass}>Full Name</label>
                        <input className={inputClass} placeholder="Jane Smith" value={resume.personalInfo.fullName} onChange={(e) => updatePersonal("fullName", e.target.value)} />
                      </div>
                      <div className="col-span-2">
                        <label className={labelClass}>Job Title</label>
                        <input className={inputClass} placeholder="Senior Software Engineer" value={resume.personalInfo.jobTitle} onChange={(e) => updatePersonal("jobTitle", e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Email</label>
                        <input className={inputClass} type="email" placeholder="jane@example.com" value={resume.personalInfo.email} onChange={(e) => updatePersonal("email", e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Phone</label>
                        <input className={inputClass} placeholder="+1 (555) 123-4567" value={resume.personalInfo.phone} onChange={(e) => updatePersonal("phone", e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Location</label>
                        <input className={inputClass} placeholder="San Francisco, CA" value={resume.personalInfo.location} onChange={(e) => updatePersonal("location", e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>LinkedIn URL</label>
                        <input className={inputClass} placeholder="linkedin.com/in/jane" value={resume.personalInfo.linkedin || ""} onChange={(e) => updatePersonal("linkedin", e.target.value)} />
                      </div>
                      <div className="col-span-2">
                        <label className={labelClass}>Website / Portfolio</label>
                        <input className={inputClass} placeholder="janesmith.dev" value={resume.personalInfo.website || ""} onChange={(e) => updatePersonal("website", e.target.value)} />
                      </div>
                      <div className="col-span-2">
                        <div className="flex items-center justify-between mb-1">
                          <label className={labelClass}>Professional Summary</label>
                          <button onClick={enhanceSummary} disabled={enhancing === "summary"} className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 disabled:opacity-50 transition">
                            <Sparkles size={12} /> {enhancing === "summary" ? "Enhancing..." : "Enhance with AI"}
                          </button>
                        </div>
                        <textarea className={inputClass + " resize-none"} rows={4} placeholder="Brief professional summary (2-3 sentences)..." value={resume.personalInfo.summary} onChange={(e) => updatePersonal("summary", e.target.value)} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Work Experience */}
                {step === 2 && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold">Work Experience</h2>
                      <button onClick={addJob} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition">
                        <Plus size={13} /> Add Job
                      </button>
                    </div>

                    {resume.experience.length === 0 && (
                      <div className="text-center py-10 text-gray-500 border border-dashed border-gray-700 rounded-xl">
                        <Briefcase size={32} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No experience added yet</p>
                        <button onClick={addJob} className="mt-3 text-xs text-indigo-400 hover:text-indigo-300">+ Add your first job</button>
                      </div>
                    )}

                    {resume.experience.map((job) => (
                      <div key={job.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-semibold text-gray-300">{job.title || "New Position"}</span>
                          <div className="flex items-center gap-2">
                            <button onClick={() => enhanceBullets(job.id)} disabled={enhancing === job.id} className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 disabled:opacity-50">
                              <Sparkles size={11} /> {enhancing === job.id ? "Enhancing..." : "AI Enhance"}
                            </button>
                            <button onClick={() => removeJob(job.id)} className="text-gray-500 hover:text-red-400 transition">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Job Title</label>
                            <input className={inputClass} placeholder="Software Engineer" value={job.title} onChange={(e) => updateJob(job.id, "title", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>Company</label>
                            <input className={inputClass} placeholder="Acme Corp" value={job.company} onChange={(e) => updateJob(job.id, "company", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>Location</label>
                            <input className={inputClass} placeholder="Remote" value={job.location} onChange={(e) => updateJob(job.id, "location", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>Start Date</label>
                            <input className={inputClass} placeholder="Jan 2022" value={job.startDate} onChange={(e) => updateJob(job.id, "startDate", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>End Date</label>
                            <input className={inputClass} placeholder="Dec 2024" disabled={job.current} value={job.endDate} onChange={(e) => updateJob(job.id, "endDate", e.target.value)} />
                          </div>
                          <div className="flex items-center gap-2 pt-5">
                            <input type="checkbox" id={`current-${job.id}`} checked={job.current} onChange={(e) => updateJob(job.id, "current", e.target.checked)} className="accent-indigo-500" />
                            <label htmlFor={`current-${job.id}`} className="text-xs text-gray-400">Current role</label>
                          </div>
                        </div>

                        <div className="mt-3">
                          <label className={labelClass}>Bullet Points (achievements & responsibilities)</label>
                          {job.bullets.map((bullet, idx) => (
                            <input key={idx} className={inputClass + " mb-2"} placeholder={`Bullet point ${idx + 1}...`} value={bullet} onChange={(e) => updateBullet(job.id, idx, e.target.value)} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Step 3: Education */}
                {step === 3 && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold">Education</h2>
                      <button onClick={addEdu} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition">
                        <Plus size={13} /> Add Education
                      </button>
                    </div>

                    {resume.education.length === 0 && (
                      <div className="text-center py-10 text-gray-500 border border-dashed border-gray-700 rounded-xl">
                        <GraduationCap size={32} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No education added yet</p>
                        <button onClick={addEdu} className="mt-3 text-xs text-indigo-400 hover:text-indigo-300">+ Add education</button>
                      </div>
                    )}

                    {resume.education.map((edu) => (
                      <div key={edu.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-semibold text-gray-300">{edu.institution || "New School"}</span>
                          <button onClick={() => removeEdu(edu.id)} className="text-gray-500 hover:text-red-400 transition">
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="col-span-2">
                            <label className={labelClass}>Institution</label>
                            <input className={inputClass} placeholder="University of California, Berkeley" value={edu.institution} onChange={(e) => updateEdu(edu.id, "institution", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>Degree</label>
                            <input className={inputClass} placeholder="Bachelor of Science" value={edu.degree} onChange={(e) => updateEdu(edu.id, "degree", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>Field of Study</label>
                            <input className={inputClass} placeholder="Computer Science" value={edu.field} onChange={(e) => updateEdu(edu.id, "field", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>Start Year</label>
                            <input className={inputClass} placeholder="2018" value={edu.startDate} onChange={(e) => updateEdu(edu.id, "startDate", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>End Year</label>
                            <input className={inputClass} placeholder="2022" value={edu.endDate} onChange={(e) => updateEdu(edu.id, "endDate", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>GPA (optional)</label>
                            <input className={inputClass} placeholder="3.8" value={edu.gpa || ""} onChange={(e) => updateEdu(edu.id, "gpa", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>Honors (optional)</label>
                            <input className={inputClass} placeholder="Cum Laude" value={edu.honors || ""} onChange={(e) => updateEdu(edu.id, "honors", e.target.value)} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Step 4: Skills */}
                {step === 4 && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold">Skills</h2>
                      <button onClick={addSkill} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition">
                        <Plus size={13} /> Add Category
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">Group skills by category (e.g., "Programming Languages", "Tools", "Soft Skills")</p>

                    {resume.skills.length === 0 && (
                      <div className="text-center py-10 text-gray-500 border border-dashed border-gray-700 rounded-xl">
                        <Wrench size={32} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No skills added yet</p>
                        <button onClick={addSkill} className="mt-3 text-xs text-indigo-400 hover:text-indigo-300">+ Add a skill category</button>
                      </div>
                    )}

                    {resume.skills.map((skill) => (
                      <div key={skill.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-semibold text-gray-300">{skill.category || "New Category"}</span>
                          <button onClick={() => removeSkill(skill.id)} className="text-gray-500 hover:text-red-400 transition">
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <label className={labelClass}>Category Name</label>
                            <input className={inputClass} placeholder="Programming Languages" value={skill.category} onChange={(e) => updateSkill(skill.id, "category", e.target.value)} />
                          </div>
                          <div>
                            <label className={labelClass}>Skills (comma-separated)</label>
                            <input className={inputClass} placeholder="Python, JavaScript, TypeScript, Go" value={skill.items.join(", ")} onChange={(e) => updateSkill(skill.id, "items", e.target.value)} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Step 5: Preview + Export */}
                {step === 5 && (
                  <div>
                    <h2 className="text-xl font-bold mb-2">Your Resume is Ready</h2>
                    <p className="text-sm text-gray-400 mb-6">Review the preview on the right and export when ready.</p>

                    <div className="space-y-3">
                      <button onClick={exportPDF} className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-semibold transition">
                        <Download size={18} /> Export as PDF
                      </button>
                      <button onClick={() => setStep(1)} className="w-full py-3 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm transition">
                        Edit Resume
                      </button>
                    </div>

                    <div className="mt-6 bg-gray-900 border border-gray-800 rounded-xl p-4 text-xs text-gray-400 space-y-1.5">
                      <p className="font-semibold text-gray-300">Export Tips:</p>
                      <p>• PDF export uses your browser's print engine — best viewed in Chrome</p>
                      <p>• For Word format, copy the preview text and paste into Google Docs</p>
                      <p>• Use a white background for ATS compatibility</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-4 border-t border-gray-800">
              <button onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1} className="flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 rounded-lg text-sm transition">
                <ChevronLeft size={16} /> Back
              </button>
              {step < 5 && (
                <button onClick={() => setStep((s) => Math.min(5, s + 1))} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm font-medium transition">
                  Next <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live Preview */}
        <div className={clsx(
          "w-full lg:w-1/2 bg-gray-900 border-l border-gray-800 overflow-y-auto p-6",
          !showPreview && "hidden lg:block"
        )}>
          <div className="sticky top-0 bg-gray-900 pb-3 mb-3 border-b border-gray-800 flex items-center justify-between z-10">
            <span className="text-xs font-medium text-gray-400">Live Preview</span>
            {step === 5 && (
              <button onClick={exportPDF} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition">
                <Download size={12} /> Export PDF
              </button>
            )}
          </div>
          <div className="bg-white rounded-lg overflow-hidden shadow-lg">
            <ResumePreview data={resume} />
          </div>
        </div>
      </div>
    </div>
  );
}
