import type { ResumeData } from "../types/resume";

interface ResumePreviewProps {
  data: ResumeData;
}

export default function ResumePreview({ data }: ResumePreviewProps) {
  const { personalInfo, experience, education, skills } = data;

  const styles: Record<string, React.CSSProperties> = {
    page: {
      width: "100%",
      maxWidth: "780px",
      margin: "0 auto",
      backgroundColor: "#ffffff",
      fontFamily: "Georgia, 'Times New Roman', serif",
      fontSize: "11px",
      lineHeight: "1.5",
      color: "#1a1a1a",
      padding: "40px 48px",
    },
    header: {
      borderBottom: "2px solid #1a1a1a",
      paddingBottom: "16px",
      marginBottom: "18px",
    },
    name: {
      fontSize: "26px",
      fontWeight: "700",
      letterSpacing: "1px",
      textTransform: "uppercase" as const,
      fontFamily: "Arial, Helvetica, sans-serif",
      marginBottom: "4px",
      color: "#111111",
    },
    jobTitle: {
      fontSize: "13px",
      color: "#555555",
      fontFamily: "Arial, Helvetica, sans-serif",
      marginBottom: "10px",
      letterSpacing: "0.5px",
    },
    contactRow: {
      display: "flex",
      flexWrap: "wrap" as const,
      gap: "16px",
      fontSize: "10px",
      color: "#444444",
      fontFamily: "Arial, Helvetica, sans-serif",
    },
    contactItem: {
      display: "flex",
      alignItems: "center",
      gap: "4px",
    },
    sectionTitle: {
      fontSize: "11px",
      fontWeight: "700",
      letterSpacing: "1.5px",
      textTransform: "uppercase" as const,
      fontFamily: "Arial, Helvetica, sans-serif",
      borderBottom: "1px solid #cccccc",
      paddingBottom: "4px",
      marginBottom: "12px",
      marginTop: "20px",
      color: "#222222",
    },
    summaryText: {
      fontSize: "11px",
      lineHeight: "1.65",
      color: "#333333",
    },
    expItem: {
      marginBottom: "16px",
    },
    expHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: "2px",
    },
    expTitle: {
      fontWeight: "700",
      fontSize: "12px",
      fontFamily: "Arial, Helvetica, sans-serif",
    },
    expDates: {
      fontSize: "10px",
      color: "#555555",
      fontFamily: "Arial, Helvetica, sans-serif",
      flexShrink: 0,
      marginLeft: "12px",
    },
    expCompany: {
      fontSize: "11px",
      color: "#444444",
      fontFamily: "Arial, Helvetica, sans-serif",
      marginBottom: "6px",
      fontStyle: "italic",
    },
    bulletList: {
      paddingLeft: "14px",
      margin: "0",
    },
    bullet: {
      marginBottom: "3px",
      lineHeight: "1.5",
      color: "#333333",
    },
    eduItem: {
      marginBottom: "12px",
    },
    eduHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    eduDegree: {
      fontWeight: "700",
      fontSize: "12px",
      fontFamily: "Arial, Helvetica, sans-serif",
    },
    eduSchool: {
      fontSize: "11px",
      color: "#444444",
      fontFamily: "Arial, Helvetica, sans-serif",
      fontStyle: "italic",
    },
    skillsGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "10px",
    },
    skillCategory: {
      marginBottom: "8px",
    },
    skillCategoryName: {
      fontWeight: "700",
      fontFamily: "Arial, Helvetica, sans-serif",
      fontSize: "10px",
      textTransform: "uppercase" as const,
      letterSpacing: "0.8px",
      color: "#333333",
      marginBottom: "3px",
    },
    skillItems: {
      fontSize: "11px",
      color: "#444444",
      lineHeight: "1.5",
    },
    placeholder: {
      color: "#bbbbbb",
      fontStyle: "italic",
    },
  };

  const hasContent = (arr: unknown[]) => arr && arr.length > 0;

  return (
    <div id="resume-preview" style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.name}>
          {personalInfo.fullName || <span style={styles.placeholder}>Your Name</span>}
        </div>
        {personalInfo.jobTitle && (
          <div style={styles.jobTitle}>{personalInfo.jobTitle}</div>
        )}
        <div style={styles.contactRow}>
          {personalInfo.email && <span style={styles.contactItem}>{personalInfo.email}</span>}
          {personalInfo.phone && <span style={styles.contactItem}>{personalInfo.phone}</span>}
          {personalInfo.location && <span style={styles.contactItem}>{personalInfo.location}</span>}
          {personalInfo.linkedin && <span style={styles.contactItem}>{personalInfo.linkedin}</span>}
          {personalInfo.website && <span style={styles.contactItem}>{personalInfo.website}</span>}
        </div>
      </div>

      {/* Professional Summary */}
      {personalInfo.summary && (
        <>
          <div style={styles.sectionTitle}>Professional Summary</div>
          <p style={styles.summaryText}>{personalInfo.summary}</p>
        </>
      )}

      {/* Experience */}
      {hasContent(experience) && (
        <>
          <div style={styles.sectionTitle}>Experience</div>
          {experience.map((job) => (
            <div key={job.id} style={styles.expItem}>
              <div style={styles.expHeader}>
                <span style={styles.expTitle}>{job.title}</span>
                <span style={styles.expDates}>
                  {job.startDate} — {job.current ? "Present" : job.endDate}
                </span>
              </div>
              <div style={styles.expCompany}>
                {job.company}{job.location ? ` · ${job.location}` : ""}
              </div>
              {job.bullets.filter(Boolean).length > 0 && (
                <ul style={styles.bulletList}>
                  {job.bullets.filter(Boolean).map((bullet, i) => (
                    <li key={i} style={styles.bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </>
      )}

      {/* Education */}
      {hasContent(education) && (
        <>
          <div style={styles.sectionTitle}>Education</div>
          {education.map((edu) => (
            <div key={edu.id} style={styles.eduItem}>
              <div style={styles.eduHeader}>
                <div>
                  <div style={styles.eduDegree}>
                    {edu.degree}{edu.field ? ` in ${edu.field}` : ""}
                  </div>
                  <div style={styles.eduSchool}>{edu.institution}</div>
                  {(edu.gpa || edu.honors) && (
                    <div style={{ fontSize: "10px", color: "#555", marginTop: "2px" }}>
                      {edu.gpa && `GPA: ${edu.gpa}`}
                      {edu.gpa && edu.honors && " · "}
                      {edu.honors}
                    </div>
                  )}
                </div>
                <span style={styles.expDates}>
                  {edu.startDate} — {edu.endDate}
                </span>
              </div>
            </div>
          ))}
        </>
      )}

      {/* Skills */}
      {hasContent(skills) && (
        <>
          <div style={styles.sectionTitle}>Skills</div>
          <div style={styles.skillsGrid}>
            {skills.map((skill) => (
              <div key={skill.id} style={styles.skillCategory}>
                {skill.category && (
                  <div style={styles.skillCategoryName}>{skill.category}</div>
                )}
                <div style={styles.skillItems}>
                  {skill.items.filter(Boolean).join(", ")}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
