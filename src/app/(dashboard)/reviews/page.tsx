
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type VendorReview = {
  id: string;
  applicationId: string;
  ownerUid: string;
  customerName: string;
  customerId: string;
  orderId: string;
  orderReference: string;
  rating: number;
  title: string;
  comment: string;
  reviewStatus: string;
  vendorReply: string;
  vendorReplyAt: unknown;
  createdAt: unknown;
  updatedAt: unknown;
  moduleId: string;
};

const REVIEW_STATUSES = [
  "ALL",
  "PUBLISHED",
  "VISIBLE",
  "PENDING",
  "HIDDEN",
  "REPORTED",
  "REJECTED",
];

function normaliseStatus(value: unknown): string {
  return String(value ?? "PUBLISHED").trim().toUpperCase();
}

function timestampToMillis(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof value.toMillis === "function"
  ) {
    return value.toMillis();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    const date = value.toDate() as Date;
    return date.getTime();
  }

  if (typeof value === "string" || typeof value === "number") {
    const millis = new Date(value).getTime();
    return Number.isFinite(millis) ? millis : 0;
  }

  return 0;
}

function formatDate(value: unknown): string {
  const millis = timestampToMillis(value);

  if (!millis) return "—";

  return new Date(millis).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normaliseRating(value: unknown): number {
  const rating = Number(value ?? 0);

  if (!Number.isFinite(rating)) return 0;

  return Math.min(5, Math.max(0, rating));
}

function isVisibleStatus(status: string): boolean {
  return status === "PUBLISHED" || status === "VISIBLE";
}

function getStatusStyle(status: string): React.CSSProperties {
  if (isVisibleStatus(status)) {
    return {
      background: "#E9F9EE",
      color: "#237A43",
    };
  }

  if (status === "REJECTED" || status === "HIDDEN") {
    return {
      background: "#FFF0F0",
      color: "#B42318",
    };
  }

  if (status === "REPORTED") {
    return {
      background: "#FFF1E4",
      color: "#A9510C",
    };
  }

  return {
    background: "#F0F0F0",
    color: "#555",
  };
}

function StarRating({
  rating,
  size = 16,
}: {
  rating: number;
  size?: number;
}) {
  const roundedRating = Math.round(normaliseRating(rating));

  return (
    <span
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 2,
        whiteSpace: "nowrap",
        fontSize: size,
      }}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          style={{
            color: index < roundedRating ? "#F59E0B" : "#E5E7EB",
          }}
        >
          ★
        </span>
      ))}
    </span>
  );
}

export default function VendorReviewsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [reviews, setReviews] = useState<VendorReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");
  const [selectedReview, setSelectedReview] =
    useState<VendorReview | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [replySuccess, setReplySuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const reviewsQuery = query(
      collection(db, "vendor_reviews"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const parsed: VendorReview[] = snapshot.docs.map((item) => {
          const data = item.data();

          return {
            id: item.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            customerName: String(
              data.customerName ?? data.reviewerName ?? "Customer"
            ),
            customerId: String(data.customerId ?? ""),
            orderId: String(data.orderId ?? ""),
            orderReference: String(
              data.orderReference ?? data.orderNumber ?? data.orderId ?? ""
            ),
            rating: normaliseRating(data.rating ?? data.stars),
            title: String(data.title ?? ""),
            comment: String(data.comment ?? data.reviewText ?? ""),
            reviewStatus: normaliseStatus(
              data.reviewStatus ?? data.status
            ),
            vendorReply: String(data.vendorReply ?? ""),
            vendorReplyAt: data.vendorReplyAt ?? null,
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
            moduleId: String(data.moduleId ?? ""),
          };
        });

        parsed.sort(
          (a, b) =>
            timestampToMillis(b.createdAt) -
            timestampToMillis(a.createdAt)
        );

        setReviews(parsed);
        setLoading(false);
      },
      () => {
        setError(
          "Unable to load reviews. Check Firestore permissions and confirm that the vendor_reviews collection uses applicationId and ownerUid."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const visibleReviews = useMemo(
    () => reviews.filter((review) => isVisibleStatus(review.reviewStatus)),
    [reviews]
  );

  const averageRating = useMemo(() => {
    if (visibleReviews.length === 0) return 0;

    const total = visibleReviews.reduce(
      (sum, review) => sum + review.rating,
      0
    );

    return total / visibleReviews.length;
  }, [visibleReviews]);

  const ratingCounts = useMemo(() => {
    const counts: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    visibleReviews.forEach((review) => {
      const rating = Math.round(review.rating);

      if (rating >= 1 && rating <= 5) {
        counts[rating] += 1;
      }
    });

    return counts;
  }, [visibleReviews]);

  const repliedCount = visibleReviews.filter(
    (review) => review.vendorReply.trim().length > 0
  ).length;

  const pendingReplyCount = visibleReviews.filter(
    (review) => !review.vendorReply.trim()
  ).length;

  const filteredReviews = useMemo(() => {
    const term = search.trim().toLowerCase();

    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();

    const sevenDaysAgo = todayStart - 6 * 24 * 60 * 60 * 1000;
    const thirtyDaysAgo = todayStart - 29 * 24 * 60 * 60 * 1000;

    return reviews.filter((review) => {
      const matchesSearch =
        !term ||
        review.customerName.toLowerCase().includes(term) ||
        review.orderReference.toLowerCase().includes(term) ||
        review.title.toLowerCase().includes(term) ||
        review.comment.toLowerCase().includes(term) ||
        review.vendorReply.toLowerCase().includes(term);

      const matchesRating =
        ratingFilter === "ALL" ||
        Math.round(review.rating) === Number(ratingFilter);

      const matchesStatus =
        statusFilter === "ALL" ||
        review.reviewStatus === statusFilter;

      const createdAtMillis = timestampToMillis(review.createdAt);

      let matchesDate = true;

      if (dateFilter === "TODAY") {
        matchesDate =
          createdAtMillis >= todayStart &&
          createdAtMillis < todayStart + 24 * 60 * 60 * 1000;
      } else if (dateFilter === "7_DAYS") {
        matchesDate = createdAtMillis >= sevenDaysAgo;
      } else if (dateFilter === "30_DAYS") {
        matchesDate = createdAtMillis >= thirtyDaysAgo;
      }

      return (
        matchesSearch &&
        matchesRating &&
        matchesStatus &&
        matchesDate
      );
    });
  }, [reviews, search, ratingFilter, statusFilter, dateFilter]);

  function openReview(review: VendorReview) {
    setSelectedReview(review);
    setReplyText(review.vendorReply);
    setReplyError("");
    setReplySuccess("");
  }

  async function submitReply() {
    if (!user || !applicationId || !selectedReview) {
      setReplyError("Your vendor session or selected review is unavailable.");
      return;
    }

    if (
      selectedReview.ownerUid !== user.uid ||
      selectedReview.applicationId !== applicationId
    ) {
      setReplyError("You do not have permission to reply to this review.");
      return;
    }

    const reply = replyText.trim();

    if (!reply) {
      setReplyError("Enter a reply before submitting.");
      return;
    }

    if (reply.length > 1000) {
      setReplyError("Your reply cannot exceed 1,000 characters.");
      return;
    }

    if (!isVisibleStatus(selectedReview.reviewStatus)) {
      setReplyError(
        "Replies can only be submitted for published reviews."
      );
      return;
    }

    setReplyLoading(true);
    setReplyError("");
    setReplySuccess("");

    try {
      const idToken = await user.getIdToken();

      const response = await fetch("/api/vendors/reviews/reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          applicationId,
          reviewId: selectedReview.id,
          reply,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          result.message ??
            result.error ??
            "The reply could not be submitted."
        );
      }

      setReplySuccess(result.message ?? "Your reply was submitted.");
      setReplyText(reply);
    } catch (err) {
      setReplyError(
        err instanceof Error
          ? err.message
          : "Unable to submit your reply."
      );
    } finally {
      setReplyLoading(false);
    }
  }

  function resetFilters() {
    setSearch("");
    setRatingFilter("ALL");
    setStatusFilter("ALL");
    setDateFilter("ALL");
  }

  return (
    <main className="juone-reviews-page" style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/dashboard" style={styles.backLink}>
            ← Dashboard
          </Link>

          <div style={styles.eyebrow}>CUSTOMER EXPERIENCE</div>
          <h1 style={styles.title}>Reviews & ratings</h1>

          <p style={styles.subtitle}>
            Monitor customer feedback, understand your rating distribution,
            and respond professionally to published reviews.
          </p>
        </div>

        <button
          type="button"
          style={styles.secondaryButton}
          onClick={resetFilters}
        >
          Reset filters
        </button>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      {!user && (
        <div style={styles.notice}>Sign in to view your reviews.</div>
      )}

      {user && !applicationId && (
        <div style={styles.notice}>
          Your vendor application could not be identified.
        </div>
      )}

      <section style={styles.overviewGrid}>
        <article style={styles.ratingCard}>
          <div style={styles.statLabel}>Overall published rating</div>

          <div style={styles.ratingSummary}>
            <strong style={styles.bigRating}>
              {loading ? "—" : averageRating.toFixed(1)}
            </strong>

            <div>
              <StarRating rating={averageRating} size={19} />
              <div style={styles.statHint}>
                {loading
                  ? "Loading ratings"
                  : `${visibleReviews.length} published review(s)`}
              </div>
            </div>
          </div>
        </article>

        <StatCard
          label="Published reviews"
          value={loading ? "—" : visibleReviews.length}
        />

        <StatCard
          label="Replied"
          value={loading ? "—" : repliedCount}
        />

        <StatCard
          label="Awaiting reply"
          value={loading ? "—" : pendingReplyCount}
        />
      </section>

      <section style={styles.card}>
        <h2 style={styles.sectionTitle}>Rating distribution</h2>

        <div style={styles.distribution}>
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = ratingCounts[rating];
            const percentage =
              visibleReviews.length > 0
                ? (count / visibleReviews.length) * 100
                : 0;

            return (
              <div key={rating} style={styles.distributionRow}>
                <div style={styles.distributionLabel}>{rating} ★</div>

                <div style={styles.barTrack}>
                  <div
                    style={{
                      ...styles.barFill,
                      width: `${percentage}%`,
                    }}
                  />
                </div>

                <div style={styles.distributionCount}>
                  {loading ? "—" : count}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section style={styles.filters}>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search customer, order, review, or reply..."
          style={styles.search}
        />

        <select
          value={ratingFilter}
          onChange={(event) => setRatingFilter(event.target.value)}
          style={styles.filter}
          aria-label="Filter by rating"
        >
          <option value="ALL">All ratings</option>
          <option value="5">5 stars</option>
          <option value="4">4 stars</option>
          <option value="3">3 stars</option>
          <option value="2">2 stars</option>
          <option value="1">1 star</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          style={styles.filter}
          aria-label="Filter by review status"
        >
          {REVIEW_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === "ALL"
                ? "All review statuses"
                : status.replaceAll("_", " ")}
            </option>
          ))}
        </select>

        <select
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
          style={styles.filter}
          aria-label="Filter reviews by date"
        >
          <option value="ALL">Any date</option>
          <option value="TODAY">Today</option>
          <option value="7_DAYS">Last 7 days</option>
          <option value="30_DAYS">Last 30 days</option>
        </select>
      </section>

      {loading ? (
        <div style={styles.empty}>Loading reviews...</div>
      ) : filteredReviews.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>★</div>
          <h3 style={{ margin: "0 0 7px" }}>No reviews found</h3>
          <p style={{ margin: 0 }}>
            Try different filters or check again when new reviews arrive.
          </p>
        </div>
      ) : (
        <section style={styles.reviewList}>
          {filteredReviews.map((review) => (
            <article key={review.id} style={styles.reviewCard}>
              <div style={styles.reviewHeader}>
                <div style={styles.customerBlock}>
                  <div style={styles.avatar}>
                    {review.customerName.trim().charAt(0).toUpperCase() || "C"}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div style={styles.customerName}>
                      {review.customerName}
                    </div>

                    <div style={styles.reviewMeta}>
                      {formatDate(review.createdAt)}
                      {review.orderReference
                        ? ` · Order ${review.orderReference}`
                        : ""}
                    </div>
                  </div>
                </div>

                <span
                  style={{
                    ...styles.badge,
                    ...getStatusStyle(review.reviewStatus),
                  }}
                >
                  {review.reviewStatus.replaceAll("_", " ")}
                </span>
              </div>

              <div style={styles.ratingLine}>
                <StarRating rating={review.rating} />
                <strong style={styles.ratingNumber}>
                  {review.rating.toFixed(1)}/5
                </strong>
              </div>

              {review.title && (
                <h3 style={styles.reviewTitle}>{review.title}</h3>
              )}

              <p style={styles.reviewComment}>
                {review.comment || "No written comment was provided."}
              </p>

              {review.vendorReply.trim() && (
                <div style={styles.replyPreview}>
                  <strong style={styles.replyHeading}>Your response</strong>
                  <p style={styles.replyText}>{review.vendorReply}</p>
                  <small style={styles.replyDate}>
                    Replied {formatDate(review.vendorReplyAt)}
                  </small>
                </div>
              )}

              <div style={styles.reviewFooter}>
                <span style={styles.reviewType}>
                  {review.moduleId || "Vendor review"}
                </span>

                <button
                  type="button"
                  style={styles.primaryButton}
                  disabled={!isVisibleStatus(review.reviewStatus)}
                  onClick={() => openReview(review)}
                >
                  {review.vendorReply.trim()
                    ? "Edit response"
                    : "Respond to review"}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <p style={styles.footerNote}>
        Review visibility and moderation are controlled by the platform.
        Vendors can respond to published reviews but cannot change the
        customer's rating or review text.
      </p>

      {selectedReview && (
        <div
          style={styles.modalBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedReview(null);
              setReplyError("");
              setReplySuccess("");
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reply-dialog-title"
            style={styles.modal}
          >
            <div style={styles.modalHeader}>
              <div>
                <div style={styles.eyebrow}>CUSTOMER FEEDBACK</div>
                <h2 id="reply-dialog-title" style={styles.modalTitle}>
                  Respond to review
                </h2>
              </div>

              <button
                type="button"
                style={styles.closeButton}
                onClick={() => setSelectedReview(null)}
                aria-label="Close reply dialog"
              >
                ✕
              </button>
            </div>

            <div style={styles.selectedReview}>
              <div style={styles.selectedCustomer}>
                {selectedReview.customerName}
              </div>

              <StarRating rating={selectedReview.rating} size={18} />

              {selectedReview.title && (
                <strong style={styles.reviewTitle}>
                  {selectedReview.title}
                </strong>
              )}

              <p style={styles.reviewComment}>
                {selectedReview.comment || "No written comment was provided."}
              </p>
            </div>

            {replyError && <div style={styles.error}>{replyError}</div>}
            {replySuccess && (
              <div style={styles.success}>{replySuccess}</div>
            )}

            <label style={styles.label}>
              Your response
              <textarea
                value={replyText}
                onChange={(event) => setReplyText(event.target.value)}
                placeholder="Thank the customer and respond professionally..."
                rows={5}
                maxLength={1000}
                style={styles.textarea}
              />
            </label>

            <div style={styles.characterCount}>
              {replyText.length}/1000 characters
            </div>

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => setSelectedReview(null)}
                disabled={replyLoading}
              >
                Close
              </button>

              <button
                type="button"
                style={styles.primaryButton}
                onClick={() => void submitReply()}
                disabled={
                  replyLoading ||
                  !replyText.trim() ||
                  !isVisibleStatus(selectedReview.reviewStatus)
                }
              >
                {replyLoading ? "Submitting..." : "Submit response"}
              </button>
            </div>
          </section>
        </div>
      )}
      <style jsx global>{`
        .juone-reviews-page {
          min-height: 100%;
          padding: 28px !important;
          background: #f5f7fb !important;
          color: #10213d !important;
        }
        .juone-reviews-page * { box-sizing: border-box; }
        .juone-reviews-page h1,
        .juone-reviews-page h2,
        .juone-reviews-page h3 { color: #07152d; }
        .juone-reviews-page header:first-child {
          padding: 21px 23px;
          border: 1px solid #e5eaf2;
          border-left: 4px solid #f47719;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 5px 18px rgba(7, 21, 45, .04);
        }
        .juone-reviews-page input,
        .juone-reviews-page select,
        .juone-reviews-page textarea {
          max-width: 100%;
          color: #24334b;
          background-color: #fff;
          border-color: #dce3ed !important;
        }
        .juone-reviews-page input:focus,
        .juone-reviews-page select:focus,
        .juone-reviews-page textarea:focus {
          outline: none;
          border-color: #f47719 !important;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, .12);
        }
        .juone-reviews-page button {
          transition: transform .16s ease, box-shadow .16s ease, background .16s ease;
        }
        .juone-reviews-page button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 5px 13px rgba(7, 21, 45, .10);
        }
        .juone-reviews-page button:disabled { cursor: not-allowed; opacity: .58; }
        .juone-reviews-page article {
          box-shadow: 0 4px 15px rgba(7, 21, 45, .035);
        }
        .juone-reviews-page .review-list,
        .juone-reviews-page section[style*="flex-direction: column"] {
          min-width: 0;
        }
        @media (max-width: 760px) {
          .juone-reviews-page { padding: 17px !important; }
          .juone-reviews-page header:first-child {
            align-items: flex-start !important;
            flex-direction: column;
            padding: 17px !important;
          }
          .juone-reviews-page header:first-child h1 { font-size: 24px !important; }
          .juone-reviews-page section[style*="grid-template-columns"] {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          .juone-reviews-page section[style*="grid-template-columns"] > article:first-child {
            grid-column: 1 / -1 !important;
          }
          .juone-reviews-page input,
          .juone-reviews-page select { width: 100%; min-width: 0; }
          .juone-reviews-page section[style*="gap: 11px"] {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .juone-reviews-page section[style*="gap: 11px"] input {
            grid-column: 1 / -1;
          }
        }
        @media (max-width: 440px) {
          .juone-reviews-page { padding: 12px !important; }
          .juone-reviews-page section[style*="grid-template-columns"] {
            grid-template-columns: minmax(0, 1fr) !important;
          }
          .juone-reviews-page section[style*="grid-template-columns"] > article:first-child {
            grid-column: auto !important;
          }
          .juone-reviews-page section[style*="gap: 11px"] {
            grid-template-columns: minmax(0, 1fr);
          }
          .juone-reviews-page section[style*="gap: 11px"] input {
            grid-column: auto;
          }
        }
      `}</style>
    </main>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <article style={styles.statCard}>
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
    </article>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: 28,
    minHeight: "100%",
    background: "#F5F7FB",
    color: "#10213D",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 24,
  },
  backLink: {
    display: "inline-block",
    color: "#F47719",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.3,
    color: "#F47719",
  },
  title: {
    margin: "7px 0",
    fontSize: 28,
    fontWeight: 800,
  },
  subtitle: {
    color: "#68768C",
    fontSize: 13,
    lineHeight: 1.6,
    margin: 0,
    maxWidth: 720,
  },
  overviewGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(175px,1fr))",
    gap: 14,
    marginBottom: 20,
  },
  ratingCard: {
    background: "#fff",
    border: "1px solid #E5EAF2",
    borderRadius: 13,
    padding: 18,
    gridColumn: "span 2",
  },
  ratingSummary: {
    display: "flex",
    alignItems: "center",
    gap: 17,
    flexWrap: "wrap",
    marginTop: 10,
  },
  bigRating: {
    fontSize: 39,
    fontWeight: 800,
    lineHeight: 1,
  },
  statCard: {
    background: "#fff",
    border: "1px solid #E5EAF2",
    borderRadius: 13,
    padding: 17,
    minWidth: 0,
  },
  statLabel: {
    fontSize: 12,
    color: "#68768C",
  },
  statValue: {
    fontSize: 27,
    fontWeight: 800,
    marginTop: 9,
  },
  statHint: {
    fontSize: 10,
    color: "#8290A4",
    marginTop: 5,
  },
  card: {
    background: "#fff",
    border: "1px solid #E5EAF2",
    borderRadius: 13,
    padding: 19,
    marginBottom: 20,
  },
  sectionTitle: {
    margin: "0 0 17px",
    fontSize: 15,
    fontWeight: 800,
  },
  distribution: {
    display: "flex",
    flexDirection: "column",
    gap: 11,
    maxWidth: 650,
  },
  distributionRow: {
    display: "grid",
    gridTemplateColumns: "48px minmax(80px,1fr) 35px",
    gap: 12,
    alignItems: "center",
  },
  distributionLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: "#526078",
  },
  barTrack: {
    height: 9,
    background: "#EDF1F6",
    borderRadius: 10,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    background: "#F59E0B",
    borderRadius: 10,
    transition: "width .2s ease",
  },
  distributionCount: {
    textAlign: "right",
    fontSize: 11,
    color: "#68768C",
  },
  filters: {
    display: "flex",
    gap: 11,
    flexWrap: "wrap",
    marginBottom: 18,
    alignItems: "center",
  },
  search: {
    flex: "1 1 260px",
    minWidth: 0,
    padding: "11px 13px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 13,
    background: "#fff",
  },
  filter: {
    padding: "11px 12px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 12,
    background: "#fff",
  },
  secondaryButton: {
    border: "1px solid #DCE3ED",
    borderRadius: 8,
    background: "#fff",
    color: "#35445D",
    padding: "10px 12px",
    fontWeight: 700,
    fontSize: 12,
    cursor: "pointer",
  },
  primaryButton: {
    border: 0,
    borderRadius: 8,
    background: "#F47719",
    color: "#fff",
    padding: "10px 13px",
    fontWeight: 800,
    fontSize: 11,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  error: {
    padding: 12,
    borderRadius: 9,
    color: "#B42318",
    background: "#FFF0F0",
    marginBottom: 14,
    fontSize: 12,
    lineHeight: 1.6,
  },
  success: {
    padding: 12,
    borderRadius: 9,
    color: "#237A43",
    background: "#EDFFF3",
    marginBottom: 14,
    fontSize: 12,
    lineHeight: 1.6,
  },
  notice: {
    background: "#FFF4E8",
    border: "1px solid #F9D8B6",
    color: "#8D4A0B",
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
    fontSize: 13,
  },
  empty: {
    textAlign: "center",
    padding: 45,
    border: "1px dashed #DCE3ED",
    borderRadius: 14,
    background: "#fff",
    color: "#68768C",
  },
  emptyIcon: {
    fontSize: 36,
    color: "#F47719",
    marginBottom: 10,
  },
  reviewList: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  reviewCard: {
    background: "#fff",
    border: "1px solid #E5EAF2",
    borderRadius: 13,
    padding: 19,
    minWidth: 0,
  },
  reviewHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
  },
  customerBlock: {
    display: "flex",
    alignItems: "center",
    gap: 11,
    minWidth: 0,
  },
  avatar: {
    width: 39,
    height: 39,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    background: "#FFF0E2",
    color: "#C45B0C",
    fontWeight: 800,
    fontSize: 16,
  },
  customerName: {
    fontSize: 13,
    fontWeight: 800,
    overflowWrap: "anywhere",
  },
  reviewMeta: {
    fontSize: 10,
    color: "#8290A4",
    marginTop: 5,
  },
  badge: {
    display: "inline-block",
    fontSize: 10,
    fontWeight: 800,
    padding: "6px 8px",
    borderRadius: 20,
    whiteSpace: "nowrap",
  },
  ratingLine: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    marginTop: 16,
  },
  ratingNumber: {
    color: "#6F6258",
    fontSize: 11,
  },
  reviewTitle: {
    margin: "12px 0 5px",
    fontSize: 14,
    fontWeight: 800,
    overflowWrap: "anywhere",
  },
  reviewComment: {
    margin: "10px 0 0",
    fontSize: 12,
    lineHeight: 1.8,
    color: "#526078",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
  replyPreview: {
    marginTop: 15,
    borderLeft: "3px solid #F47719",
    borderRadius: "0 8px 8px 0",
    background: "#F8FAFD",
    padding: "12px 14px",
  },
  replyHeading: {
    fontSize: 11,
    color: "#A9510C",
  },
  replyText: {
    margin: "7px 0",
    fontSize: 12,
    color: "#35445D",
    lineHeight: 1.7,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
  replyDate: {
    color: "#8290A4",
    fontSize: 10,
  },
  reviewFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    marginTop: 17,
    paddingTop: 13,
    borderTop: "1px solid #E9EDF4",
  },
  reviewType: {
    color: "#8290A4",
    fontSize: 10,
  },
  footerNote: {
    color: "#8290A4",
    fontSize: 11,
    lineHeight: 1.7,
    marginTop: 18,
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    background: "rgba(28,20,12,.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
  },
  modal: {
    width: "100%",
    maxWidth: 590,
    maxHeight: "90vh",
    overflowY: "auto",
    background: "#fff",
    borderRadius: 16,
    padding: 23,
    boxShadow: "0 20px 70px rgba(0,0,0,.2)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 20,
  },
  modalTitle: {
    margin: "7px 0 0",
    fontSize: 21,
    fontWeight: 800,
  },
  closeButton: {
    width: 34,
    height: 34,
    flexShrink: 0,
    border: "1px solid #DCE3ED",
    borderRadius: 8,
    background: "#fff",
    cursor: "pointer",
  },
  selectedReview: {
    padding: 15,
    border: "1px solid #E9EDF4",
    borderRadius: 10,
    marginBottom: 18,
    background: "#F8FAFD",
  },
  selectedCustomer: {
    fontSize: 13,
    fontWeight: 800,
    marginBottom: 8,
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    fontSize: 12,
    fontWeight: 800,
    color: "#35445D",
  },
  textarea: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    padding: 12,
    font: "inherit",
    fontSize: 12,
    lineHeight: 1.7,
    resize: "vertical",
    outlineColor: "#F47719",
  },
  characterCount: {
    textAlign: "right",
    fontSize: 10,
    color: "#8290A4",
    marginTop: 6,
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 20,
  },
};
