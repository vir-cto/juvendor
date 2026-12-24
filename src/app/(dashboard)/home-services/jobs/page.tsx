
"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { vendorApi } from "@/lib/client/vendorApi";

const SOURCE: "appointments" | "bookings" = "appointments";

type Job = {
  id: string;
  reference: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  date: string;
  startTime: string;
  endTime: string;
  address: string;
  status: string;
  staffId: string;
  staffName: string;
  rescheduleCount: number;
};

type Staff = { id: string; name: string; isActive: boolean };
type DialogKind = "reject" | "cancel" | "noshow" | "reschedule" | "start" | "assign";

const NEW_STATUSES = ["REQUESTED", "PENDING", "PENDING_CONFIRMATION"];

const styles = {
  page: {
    minHeight: "100vh",
    padding: "28px",
    background: "#F5F7FB",
    color: "#07152D",
  } as React.CSSProperties,
  card: {
    background: "#FFFFFF",
    border: "1px solid #E5EAF2",
    borderRadius: 16,
    padding: 20,
    boxShadow: "0 3px 12px rgba(7,21,45,0.04)",
  } as React.CSSProperties,
  button: {
    border: "none",
    borderRadius: 9,
    padding: "10px 15px",
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
  } as React.CSSProperties,
  input: {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 14,
    color: "#07152D",
    background: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
  } as React.CSSProperties,
};

function statusStyle(status: string) {
  if (status === "COMPLETED") return { background: "#E5F7ED", color: "#16834A" };
  if (["CANCELLED", "REJECTED", "NO_SHOW"].includes(status))
    return { background: "#FDECEC", color: "#C43B3B" };
  if (status === "CONFIRMED") return { background: "#E8F0FF", color: "#2459B5" };
  if (status === "IN_PROGRESS") return { background: "#FFF0DF", color: "#C66A13" };
  return { background: "#FFF4DB", color: "#A66A08" };
}

export default function JobsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [filter, setFilter] = useState("OPEN");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dialog, setDialog] = useState<{ job: Job; kind: DialogKind } | null>(null);
  const [reason, setReason] = useState("");
  const [otp, setOtp] = useState("");
  const [staffId, setStaffId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    const scope = [
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid),
    ];

    const stopJobs = onSnapshot(
      query(collection(db, SOURCE), ...scope),
      (snap) => {
        setJobs(
          snap.docs
            .map((item) => {
              const d = item.data();
              const scheduledDate =
                typeof d.scheduledAt?.toDate === "function"
                  ? d.scheduledAt.toDate()
                  : null;

              return {
                id: item.id,
                reference: String(
                  d.bookingNumber ??
                    d.appointmentReference ??
                    d.bookingReference ??
                    d.appointmentNumber ??
                    item.id
                ),
                serviceName: String(d.serviceName ?? "Service"),
                customerName: String(d.customerName ?? d.guestName ?? "Customer"),
                customerPhone: String(d.customerPhone ?? d.guestPhone ?? ""),
                date: String(
                  d.appointmentDate ??
                    d.date ??
                    (scheduledDate ? scheduledDate.toISOString().slice(0, 10) : "")
                ),
                startTime: String(
                  d.startTime ??
                    (scheduledDate
                      ? scheduledDate.toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "")
                ),
                endTime: String(d.endTime ?? ""),
                address: [d.address ?? d.serviceAddress, d.city]
                  .filter(Boolean)
                  .join(", "),
                status: String(
                  d.appointmentStatus ?? d.bookingStatus ?? d.status ?? "REQUESTED"
                ).toUpperCase(),
                staffId: String(d.assignedStaffId ?? ""),
                staffName: String(d.assignedStaffName ?? ""),
                rescheduleCount: Number(d.rescheduleCount ?? 0),
              };
            })
            .sort((a, b) =>
              `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
            )
        );
        setLoading(false);
      },
      () => {
        setError("Unable to load jobs.");
        setLoading(false);
      }
    );

    const stopStaff = onSnapshot(
      query(collection(db, "home_service_staff"), ...scope),
      (snap) =>
        setStaff(
          snap.docs.map((d) => ({
            id: d.id,
            name: String(d.data().name ?? ""),
            isActive: d.data().isActive !== false,
          }))
        )
    );

    return () => {
      stopJobs();
      stopStaff();
    };
  }, [user?.uid, applicationId]);

  const visible = useMemo(
    () =>
      jobs.filter((job) => {
        if (filter === "OPEN")
          return !["COMPLETED", "CANCELLED", "REJECTED", "NO_SHOW"].includes(
            job.status
          );
        if (filter === "NEW") return NEW_STATUSES.includes(job.status);
        return ["COMPLETED", "CANCELLED", "REJECTED", "NO_SHOW"].includes(
          job.status
        );
      }),
    [jobs, filter]
  );

  const counts = useMemo(
    () => ({
      total: jobs.length,
      new: jobs.filter((j) => NEW_STATUSES.includes(j.status)).length,
      active: jobs.filter((j) =>
        ["CONFIRMED", "IN_PROGRESS"].includes(j.status)
      ).length,
      completed: jobs.filter((j) => j.status === "COMPLETED").length,
    }),
    [jobs]
  );

  function openDialog(job: Job, kind: DialogKind) {
    setDialog({ job, kind });
    setReason("");
    setOtp("");
    setStaffId(job.staffId);
    setDate(job.date);
    setStartTime(job.startTime);
    setEndTime(job.endTime);
  }

  async function run(
    path: string,
    payload: Record<string, unknown>,
    doneMessage: string
  ) {
    if (!user || !applicationId) return;

    setError("");
    setSuccess("");
    setBusy(true);

    try {
      await vendorApi(user, path, {
        applicationId,
        source: SOURCE,
        ...payload,
      });
      setSuccess(doneMessage);
      setDialog(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The action failed.");
    } finally {
      setBusy(false);
    }
  }

  const setStatus = (
    job: Job,
    nextStatus: string,
    extra: Record<string, unknown> = {}
  ) =>
    run(
      "/api/vendors/bookings/update-status",
      { bookingId: job.id, nextStatus, ...extra },
      `Job updated to ${nextStatus.replaceAll("_", " ")}.`
    );

  function confirmDialog() {
    if (!dialog) return;
    const { job, kind } = dialog;

    if (kind === "reject")
      void setStatus(job, "REJECTED", { cancellationReason: reason });
    if (kind === "cancel")
      void setStatus(job, "CANCELLED", { cancellationReason: reason });
    if (kind === "noshow")
      void setStatus(job, "NO_SHOW", { cancellationReason: reason });
    if (kind === "start") void setStatus(job, "IN_PROGRESS", { otp });

    if (kind === "assign") {
      void run(
        "/api/vendors/bookings/manage",
        { bookingId: job.id, action: "ASSIGN_STAFF", staffId },
        "Staff assigned."
      );
    }

    if (kind === "reschedule") {
      void run(
        "/api/vendors/bookings/manage",
        {
          bookingId: job.id,
          action: "RESCHEDULE",
          date,
          startTime,
          endTime,
          reason,
        },
        "Job rescheduled. The customer will see the new time."
      );
    }
  }

  const titles: Record<DialogKind, string> = {
    reject: "Reject this job",
    cancel: "Cancel this job",
    noshow: "Mark customer as no-show",
    reschedule: "Reschedule this job",
    start: "Start the job",
    assign: "Assign staff",
  };

  const needsReason =
    ["reject", "cancel", "reschedule"].includes(dialog?.kind ?? "") ||
    dialog?.kind === "noshow";

  const canConfirm =
    dialog?.kind === "start"
      ? otp.length >= 4
      : dialog?.kind === "assign"
        ? Boolean(staffId)
        : dialog?.kind === "reschedule"
          ? Boolean(date && startTime && reason.trim())
          : needsReason
            ? Boolean(reason.trim())
            : true;

  const filters = [
    { key: "NEW", label: "New requests" },
    { key: "OPEN", label: "Open jobs" },
    { key: "CLOSED", label: "Closed jobs" },
  ];

  return (
    <main style={styles.page}>
      <style jsx>{`
        .hero {
          background: linear-gradient(115deg, #07152d, #142e53);
          border-radius: 18px;
          padding: 26px;
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 22px;
        }
        .hero-tag {
          color: #ffad70;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
        }
        .hero h1 {
          font-size: 27px;
          margin: 8px 0;
          font-weight: 750;
        }
        .hero p {
          color: #d1dbea;
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
          max-width: 570px;
        }
        .hero-icon {
          width: 64px;
          height: 64px;
          flex-shrink: 0;
          border-radius: 18px;
          display: grid;
          place-items: center;
          background: rgba(255,255,255,0.1);
          color: #ff9a50;
          font-size: 30px;
        }
        .stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }
        .stat-label {
          color: #68778d;
          font-size: 13px;
          font-weight: 500;
        }
        .stat-value {
          font-size: 27px;
          font-weight: 750;
          margin-top: 10px;
          color: #07152d;
        }
        .stat-mark {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #fff0e5;
          color: #f47719;
          font-size: 17px;
          font-weight: 700;
        }
        .section-heading {
          font-size: 17px;
          font-weight: 750;
          margin: 0;
        }
        .filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin: 16px 0;
        }
        .filter-button {
          border: 1px solid #dce3ed;
          background: white;
          color: #526178;
          padding: 10px 15px;
          border-radius: 9px;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
        }
        .filter-button.active {
          background: #07152d;
          color: white;
          border-color: #07152d;
        }
        .job-list {
          display: grid;
          gap: 14px;
        }
        .job-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          flex-wrap: wrap;
        }
        .job-title {
          font-size: 16px;
          font-weight: 750;
          margin: 0 0 6px;
        }
        .muted {
          color: #718096;
          font-size: 13px;
          line-height: 1.6;
        }
        .status {
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 750;
          white-space: nowrap;
        }
        .details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-top: 18px;
        }
        .detail {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          min-width: 0;
        }
        .detail-icon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          background: #f1f4f9;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .detail-label {
          color: #8995a7;
          font-size: 11px;
          margin-bottom: 3px;
        }
        .detail-value {
          font-size: 13px;
          font-weight: 600;
          overflow-wrap: anywhere;
        }
        .job-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 18px;
          padding-top: 15px;
          border-top: 1px solid #edf0f5;
        }
        .action {
          border: 1px solid #dce3ed;
          background: white;
          color: #34445c;
          border-radius: 8px;
          padding: 9px 12px;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
        }
        .action.primary {
          color: white;
          background: #f47719;
          border-color: #f47719;
        }
        .action.danger {
          color: #c43b3b;
          border-color: #f2caca;
          background: #fffafa;
        }
        .action:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .empty {
          text-align: center;
          padding: 48px 20px;
        }
        .empty-icon {
          width: 54px;
          height: 54px;
          margin: 0 auto 14px;
          display: grid;
          place-items: center;
          background: #fff0e5;
          color: #f47719;
          border-radius: 16px;
          font-size: 24px;
        }
        .alert {
          border-radius: 10px;
          padding: 12px 15px;
          margin-bottom: 14px;
          font-size: 13px;
        }
        .error {
          background: #fff0f0;
          color: #b42318;
          border: 1px solid #f5cccc;
        }
        .success {
          background: #eaf8ef;
          color: #167344;
          border: 1px solid #c8ebd5;
        }
        .backdrop {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(4, 13, 29, 0.62);
          display: grid;
          place-items: center;
          padding: 18px;
          overflow-y: auto;
        }
        .modal {
          width: 100%;
          max-width: 470px;
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .modal-title {
          font-size: 19px;
          font-weight: 750;
          margin: 0 0 6px;
        }
        .field {
          display: block;
          font-size: 13px;
          font-weight: 650;
          color: #34445c;
          margin-top: 16px;
        }
        .field input,
        .field select,
        .field textarea {
          display: block;
          margin-top: 7px;
        }
        .modal-actions {
          display: flex;
          gap: 9px;
          margin-top: 22px;
        }
        .modal-actions button {
          flex: 1;
        }
        @media (max-width: 850px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 600px) {
          .page {
            padding: 16px !important;
          }
          .hero {
            padding: 20px;
          }
          .hero h1 {
            font-size: 23px;
          }
          .hero-icon {
            display: none;
          }
          .stats {
            gap: 10px;
          }
          .stat-value {
            font-size: 23px;
          }
          .details {
            grid-template-columns: 1fr;
          }
          .modal {
            padding: 19px;
          }
        }
      `}</style>

      <section className="hero">
        <div>
          <div className="hero-tag">JUONE · HOME SERVICES</div>
          <h1>Manage your jobs</h1>
          <p>
            Review service requests, coordinate technicians, and keep every
            customer appointment on track.
          </p>
        </div>
        <div className="hero-icon">⌂</div>
      </section>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <section className="stats">
        {[
          { label: "Total jobs", value: counts.total, icon: "▦" },
          { label: "New requests", value: counts.new, icon: "✦" },
          { label: "Active jobs", value: counts.active, icon: "◷" },
          { label: "Completed jobs", value: counts.completed, icon: "✓" },
        ].map((item) => (
          <div key={item.label} style={styles.card}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="stat-label">{item.label}</span>
              <span className="stat-mark">{item.icon}</span>
            </div>
            <div className="stat-value">{item.value}</div>
          </div>
        ))}
      </section>

      <section style={styles.card}>
        <div className="job-top">
          <div>
            <h2 className="section-heading">Job requests and appointments</h2>
            <p className="muted" style={{ margin: "5px 0 0" }}>
              View requests and manage their progress.
            </p>
          </div>
          <span className="muted">{visible.length} jobs shown</span>
        </div>

        <div className="filters">
          {filters.map((item) => (
            <button
              key={item.key}
              className={`filter-button ${filter === item.key ? "active" : ""}`}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty">
            <p className="muted">Loading jobs...</p>
          </div>
        ) : visible.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">▦</div>
            <h3 style={{ margin: "0 0 6px", fontSize: 16 }}>No jobs found</h3>
            <p className="muted" style={{ margin: 0 }}>
              There are no jobs in this section right now.
            </p>
          </div>
        ) : (
          <div className="job-list">
            {visible.map((job) => (
              <article
                key={job.id}
                style={{
                  border: "1px solid #E7ECF3",
                  borderRadius: 13,
                  padding: 18,
                }}
              >
                <div className="job-top">
                  <div>
                    <h3 className="job-title">{job.serviceName}</h3>
                    <div className="muted">
                      Ref: {job.reference} · {job.customerName}
                      {job.customerPhone && ` · ${job.customerPhone}`}
                    </div>
                  </div>
                  <span
                    className="status"
                    style={statusStyle(job.status)}
                  >
                    {job.status.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="details">
                  <div className="detail">
                    <span className="detail-icon">▦</span>
                    <div>
                      <div className="detail-label">Date and time</div>
                      <div className="detail-value">
                        {job.date || "Date not set"}{" "}
                        {job.startTime}
                        {job.endTime && ` – ${job.endTime}`}
                      </div>
                    </div>
                  </div>

                  <div className="detail">
                    <span className="detail-icon">⌖</span>
                    <div>
                      <div className="detail-label">Service address</div>
                      <div className="detail-value">
                        {job.address || "Address not provided"}
                      </div>
                    </div>
                  </div>

                  <div className="detail">
                    <span className="detail-icon">♙</span>
                    <div>
                      <div className="detail-label">Assigned technician</div>
                      <div className="detail-value">
                        {job.staffName || "Not assigned"}
                      </div>
                    </div>
                  </div>

                  <div className="detail">
                    <span className="detail-icon">↻</span>
                    <div>
                      <div className="detail-label">Reschedule history</div>
                      <div className="detail-value">
                        {job.rescheduleCount} time(s)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="job-actions">
                  {NEW_STATUSES.includes(job.status) && (
                    <>
                      <button
                        className="action primary"
                        disabled={busy}
                        onClick={() => void setStatus(job, "CONFIRMED")}
                      >
                        Confirm job
                      </button>
                      <button
                        className="action"
                        disabled={busy}
                        onClick={() => openDialog(job, "reschedule")}
                      >
                        Reschedule
                      </button>
                      <button
                        className="action danger"
                        disabled={busy}
                        onClick={() => openDialog(job, "reject")}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {job.status === "CONFIRMED" && (
                    <>
                      <button
                        className="action"
                        disabled={busy}
                        onClick={() => openDialog(job, "assign")}
                      >
                        {job.staffId ? "Change staff" : "Assign staff"}
                      </button>
                      <button
                        className="action primary"
                        disabled={busy}
                        onClick={() => openDialog(job, "start")}
                      >
                        Start job · OTP
                      </button>
                      <button
                        className="action"
                        disabled={busy}
                        onClick={() => openDialog(job, "reschedule")}
                      >
                        Reschedule
                      </button>
                      <button
                        className="action"
                        disabled={busy}
                        onClick={() => openDialog(job, "noshow")}
                      >
                        No-show
                      </button>
                      <button
                        className="action danger"
                        disabled={busy}
                        onClick={() => openDialog(job, "cancel")}
                      >
                        Cancel
                      </button>
                    </>
                  )}

                  {job.status === "IN_PROGRESS" && (
                    <button
                      className="action primary"
                      disabled={busy}
                      onClick={() => void setStatus(job, "COMPLETED")}
                    >
                      Mark completed
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {dialog && (
        <div
          className="backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) setDialog(null);
          }}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <h2 className="modal-title">{titles[dialog.kind]}</h2>
            <p className="muted" style={{ margin: 0 }}>
              {dialog.job.serviceName} · {dialog.job.reference}
            </p>

            {dialog.kind === "start" && (
              <label className="field">
                Customer OTP (4 digits)
                <input
                  style={styles.input}
                  inputMode="numeric"
                  maxLength={6}
                  autoFocus
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="Enter customer OTP"
                />
                <span className="muted">
                  The customer sees this code in their app. Five wrong tries
                  lock the job.
                </span>
              </label>
            )}

            {dialog.kind === "assign" && (
              <label className="field">
                Select technician
                <select
                  style={styles.input}
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                >
                  <option value="">Select technician</option>
                  {staff
                    .filter((s) => s.isActive)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </select>
                {staff.length === 0 && (
                  <span className="muted">
                    Add staff first on the Staff page.
                  </span>
                )}
              </label>
            )}

            {dialog.kind === "reschedule" && (
              <>
                <label className="field">
                  New date
                  <input
                    style={styles.input}
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>
                <div style={{ display: "flex", gap: 10 }}>
                  <label className="field" style={{ flex: 1 }}>
                    From
                    <input
                      style={styles.input}
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </label>
                  <label className="field" style={{ flex: 1 }}>
                    To
                    <input
                      style={styles.input}
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </label>
                </div>
              </>
            )}

            {needsReason && (
              <label className="field">
                Reason
                <textarea
                  style={{ ...styles.input, minHeight: 85, resize: "vertical" }}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter the reason"
                />
              </label>
            )}

            <div className="modal-actions">
              <button
                className="action primary"
                disabled={busy || !canConfirm}
                onClick={confirmDialog}
              >
                {busy ? "Saving..." : "Confirm"}
              </button>
              <button
                className="action"
                disabled={busy}
                onClick={() => setDialog(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
