import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  HiOutlineChatBubbleLeftEllipsis,
  HiOutlineBriefcase,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiStar,
  HiOutlineStar,
  HiXMark,
  HiPhoto,
  HiAcademicCap,
} from "react-icons/hi2";
import config from "../../config.js";
import { TestimonialsSkeleton } from "../Loader/Loader";
import SectionHeading from "../SectionHeading/SectionHeading";
import ComingSoon from "../ComingSoon/ComingSoon";
import "./Testimonials.css";

function extractText(blocks) {
  return blocks
    ?.filter((b) => b.type === "paragraph")
    .flatMap((b) => b.children)
    .filter((c) => c.type === "text" && c.text.trim())
    .map((c) => c.text)
    .join(" ") || "";
}

function toRichText(text) {
  return [
    {
      type: "paragraph",
      children: [{ type: "text", text }],
    },
  ];
}

function StarRating({ value, onChange }) {
  const [animating, setAnimating] = useState(null);
  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={`star-btn ${star <= value ? "is-filled" : ""} ${animating === star ? "is-animating" : ""}`}
          onClick={() => {
            onChange?.(star);
            setAnimating(star);
            setTimeout(() => setAnimating(null), 300);
          }}
        >
          {star <= value ? <HiStar /> : <HiOutlineStar />}
        </button>
      ))}
    </div>
  );
}

const PAGE_SIZE = 6;

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState(null);
  const [page, setPage] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    studentName: "",
    placementCompany: "",
    department: "",
    message: "",
    Stars: 5,
  });
  const [departments, setDepartments] = useState([]);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef(null);

  const fetchTestimonials = async () => {
    try {
      const { data: res } = await axios.get(
        `${config.BASE_URL}/api/testimonials?populate=*`
      );
      if (res.data?.length) {
        setTestimonials(
          res.data.map((item) => ({
            id: item.id,
            name: item.studentName || "",
            message: extractText(item.message),
            company: item.placementCompany || "",
            department: item.department?.deptName || "",
            stars: item.Stars || 0,
            photo: item.Photo
              ? `${config.BASE_URL}${item.Photo.url}`
              : null,
          }))
        );
      } else {
        setTestimonials([]);
      }
    } catch {
      setTestimonials([]);
    }
  };

  useEffect(() => {
    fetchTestimonials();
    (async () => {
      try {
        const { data: res } = await axios.get(
          `${config.BASE_URL}/api/departments?populate=*`
        );
        setDepartments(res.data || []);
      } catch {
        // departments failed silently
      }
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    let photoId = null;
    if (photoFile) {
      try {
        const fd = new FormData();
        fd.append("files", photoFile);
        const { data: uploadRes } = await axios.post(
          `${config.BASE_URL}/api/upload`,
          fd
        );
        photoId = uploadRes[0]?.id;
      } catch {
        toast.error("Photo upload failed. Review submitted without photo.");
      }
    }
    try {
      await axios.post(`${config.BASE_URL}/api/testimonials`, {
        data: {
          studentName: form.studentName,
          placementCompany: form.placementCompany,
          Stars: form.Stars,
          message: toRichText(form.message),
          department: form.department || null,
          Photo: photoId,
        },
      });
      toast.success("Your review has been submitted!");
      setShowForm(false);
      setForm({ studentName: "", placementCompany: "", department: "", message: "", Stars: 5 });
      setPhotoFile(null);
      setPhotoPreview(null);
      fetchTestimonials();
    } catch {
      toast.error("Failed to submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const totalPages = testimonials ? Math.ceil(testimonials.length / PAGE_SIZE) : 0;
  const pageStart = page * PAGE_SIZE;
  const visible = testimonials?.slice(pageStart, pageStart + PAGE_SIZE) || [];

  const nextPage = () =>
    setPage((p) => (p + 1 >= totalPages ? 0 : p + 1));
  const prevPage = () =>
    setPage((p) => (p === 0 ? totalPages - 1 : p - 1));

  if (testimonials === null) return <TestimonialsSkeleton />;
  if (!testimonials.length)
    return (
      <section className="testi-section">
        <div className="container">
          <SectionHeading title="Testimonials" subtitle="What our students say" />
          <ComingSoon message="Testimonials coming soon." />
        </div>
      </section>
    );

  return (
    <section className="testi-section">
      <div className="testi-bg-glow" />
      <div className="container">
        <div className="testi-header">
          <SectionHeading title="Testimonials" subtitle="What our students say" />
          <button className="testi-review-btn" onClick={() => setShowForm(true)}>
            Give Review
          </button>
        </div>

        <div className="testi-grid">
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              className="testi-grid-inner"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {visible.map((t) => (
                <div key={t.id} className="testi-card">
                  <div className="testi-card-top">
                    {t.photo ? (
                      <img src={t.photo} alt={t.name} className="testi-card-photo" />
                    ) : (
                      <div className="testi-card-photo testi-card-photo--fallback">
                        {t.name.charAt(0)}
                      </div>
                    )}
                    <div className="testi-card-meta">
                      <strong className="testi-card-name">{t.name}</strong>
                      <div className="testi-card-stars">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span key={s} className={`testi-star ${s <= t.stars ? "is-filled" : ""}`}>
                            {s <= t.stars ? <HiStar /> : <HiOutlineStar />}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="testi-card-message">"{t.message}"</p>
                  <div className="testi-card-company">
                    <HiOutlineBriefcase />
                    Placed at {t.company}
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="testi-pagination">
          <button className="testi-page-arrow" onClick={prevPage}>
            <HiOutlineChevronLeft />
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              className={`testi-page-dot ${i === page ? "is-active" : ""}`}
              onClick={() => setPage(i)}
            />
          ))}
          <button className="testi-page-arrow" onClick={nextPage}>
            <HiOutlineChevronRight />
          </button>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setShowForm(false)}>
                <HiXMark />
              </button>
              <div className="modal-header-icon">
                <HiAcademicCap />
              </div>
              <div className="modal-header-text">
                <h3>Share Your Experience</h3>
                <p>Help future students make informed decisions</p>
              </div>
              <div className="modal-header-divider" />
            </div>
            <form className="review-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-field">
                  <span>Your Name</span>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={form.studentName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, studentName: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <span>Placement Company</span>
                  <input
                    type="text"
                    required
                    placeholder="Google, TCS, Infosys..."
                    value={form.placementCompany}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, placementCompany: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="form-field">
                <span>Department</span>
                <select
                  required
                  value={form.department}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, department: e.target.value }))
                  }
                >
                  <option value="">Select your department</option>
                  {departments.map((dept) => (
                    <option key={dept.documentId || dept.id} value={dept.documentId || dept.id}>
                      {dept.deptName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <span>Rating</span>
                <StarRating
                  value={form.Stars}
                  onChange={(v) => setForm((f) => ({ ...f, Stars: v }))}
                />
              </div>
              <div className="form-field">
                <span>Your Photo <span className="form-optional">(optional)</span></span>
                <div className="form-photo-row">
                  <button
                    type="button"
                    className="form-photo-btn"
                    onClick={() => fileRef.current?.click()}
                  >
                    <HiPhoto />
                    Choose Photo
                  </button>
                  {photoPreview && (
                    <img src={photoPreview} alt="preview" className="form-photo-preview" />
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setPhotoFile(file);
                      setPhotoPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </div>
              <div className="form-field">
                <span>Your Message</span>
                <textarea
                  rows={3}
                  required
                  placeholder="Tell us about your experience..."
                  value={form.message}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, message: e.target.value }))
                  }
                />
              </div>
              <button
                type="submit"
                className="form-submit"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
