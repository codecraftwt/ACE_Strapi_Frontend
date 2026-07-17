import "./Loader.css";
import SectionHeading from "../SectionHeading/SectionHeading";

export function Skeleton({ className, style }) {
  return <div className={`skel ${className || ""}`} style={style} aria-hidden="true" />;
}

export function HeroSkeleton() {
  return (
    <div className="skel-hero" aria-label="Loading hero section">
      <div className="skel-container">
        <div className="skel-hero-body">
          <Skeleton className="skel-hero-title" />
          <Skeleton className="skel-hero-subtitle" />
          <Skeleton className="skel-hero-subtitle--short" />
          <Skeleton className="skel-hero-btn" />
        </div>
      </div>
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="skel-stats" aria-label="Loading statistics">
      <div className="skel-container">
        <div className="skel-stats-grid">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skel-stat-item">
              <Skeleton className="skel-stat-icon" />
              <Skeleton className="skel-stat-num" />
              <Skeleton className="skel-stat-label" />
              <Skeleton className="skel-stat-sub" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function NoticesSkeleton() {
  return (
    <section className="skel-section" aria-label="Loading notices">
      <div className="skel-container">
        <SectionHeading title="Notices" />
        <div className="skel-notices-list">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skel-notice-card">
              <Skeleton className="skel-notice-icon" />
              <div className="skel-notice-body">
                <div className="skel-notice-top">
                  <Skeleton className="skel-notice-badge" />
                  <Skeleton className="skel-notice-date" />
                </div>
                <Skeleton className="skel-notice-title" />
                <Skeleton className="skel-notice-desc" />
                <Skeleton className="skel-notice-desc--short" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DepartmentsSkeleton() {
  return (
    <section className="skel-section skel-dept" aria-label="Loading departments">
      <div className="skel-container">
        <SectionHeading title="Departments" />
        <div className="skel-dept-list">
          {[1, 2].map((i) => (
            <div key={i} className="skel-dept-card">
              <Skeleton className="skel-dept-photo" />
              <div className="skel-dept-info">
                <Skeleton className="skel-dept-name" />
                <Skeleton className="skel-dept-divider" />
                <Skeleton className="skel-dept-text" />
                <Skeleton className="skel-dept-text--short" />
                <Skeleton className="skel-dept-text" />
                <Skeleton className="skel-dept-location" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GallerySkeleton({ showAll }) {
  return (
    <section className="skel-section" aria-label="Loading gallery">
      <div className="skel-container">
        <SectionHeading title="Campus Gallery" />
        <div className="skel-gallery-slider">
          <Skeleton className="skel-gallery-main" />
          {!showAll && (
            <div className="skel-gallery-thumbs">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="skel-gallery-thumb" />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function VisionMissionSkeleton() {
  return (
    <section className="skel-section" aria-label="Loading vision and mission">
      <div className="skel-container">
        <SectionHeading title="Vision & Mission" />
        <div className="skel-vm-grid">
          <div className="skel-vm-card">
            <Skeleton className="skel-vm-icon" />
            <Skeleton className="skel-vm-title" />
            <Skeleton className="skel-vm-text" />
            <Skeleton className="skel-vm-text--medium" />
            <Skeleton className="skel-vm-text" />
          </div>
          <div className="skel-vm-card">
            <Skeleton className="skel-vm-icon" />
            <Skeleton className="skel-vm-title" />
            <Skeleton className="skel-vm-text" />
            <Skeleton className="skel-vm-text--medium" />
            <Skeleton className="skel-vm-text" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutSkeleton() {
  return (
    <section className="skel-section" aria-label="Loading about section">
      <div className="skel-container">
        <SectionHeading title="About" />
        <div className="skel-about-grid">
          <Skeleton className="skel-about-image" />
          <div className="skel-about-content">
            <Skeleton className="skel-about-tag" />
            <Skeleton className="skel-about-text" />
            <Skeleton className="skel-about-text--short" />
            <Skeleton className="skel-about-text" />
            <Skeleton className="skel-about-text--short" />
            <Skeleton className="skel-about-btn" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function CoursesSkeleton() {
  return (
    <section className="skel-section" aria-label="Loading courses">
      <div className="skel-container">
        <SectionHeading title="Courses Offered" />
        <div className="skel-courses-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skel-course-card">
              <div className="skel-course-header">
                <Skeleton className="skel-course-icon" />
                <Skeleton className="skel-course-name" />
              </div>
              <div className="skel-course-stats">
                <Skeleton className="skel-course-stat" />
                <Skeleton className="skel-course-stat" />
              </div>
              <Skeleton className="skel-course-badge" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AchievementsSkeleton() {
  return (
    <section className="skel-section" aria-label="Loading achievements">
      <div className="skel-container">
        <SectionHeading title="Achievements" />
        <div className="skel-ach-slider">
          <Skeleton className="skel-ach-main" />
        </div>
      </div>
    </section>
  );
}

export function PlacementsSkeleton() {
  return (
    <section className="skel-section" aria-label="Loading placements">
      <div className="skel-container">
        <SectionHeading title="Placements" />
        <div className="skel-pl-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skel-pl-card">
              <div className="skel-pl-top">
                <Skeleton className="skel-pl-logo" />
                <div className="skel-pl-info">
                  <Skeleton className="skel-pl-name" />
                  <Skeleton className="skel-pl-year" />
                </div>
              </div>
              <div className="skel-pl-body">
                <Skeleton className="skel-pl-student" />
                <Skeleton className="skel-pl-package" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSkeleton() {
  return (
    <section className="skel-section" aria-label="Loading testimonials">
      <div className="skel-container">
        <SectionHeading title="Testimonials" />
        <div className="skel-testi-carousel">
          <Skeleton className="skel-testi-card">
            <Skeleton className="skel-testi-quote" />
            <Skeleton className="skel-testi-line" />
            <Skeleton className="skel-testi-line--short" />
            <Skeleton className="skel-testi-line" />
            <div className="skel-testi-author">
              <Skeleton className="skel-testi-photo" />
              <div className="skel-testi-author-info">
                <Skeleton className="skel-testi-author-name" />
                <Skeleton className="skel-testi-author-dept" />
              </div>
            </div>
          </Skeleton>
        </div>
      </div>
    </section>
  );
}
