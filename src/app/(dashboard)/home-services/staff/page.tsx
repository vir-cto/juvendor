
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type Staff = {
  id: string;
  name: string;
  phone: string;
  skills: string;
  isActive: boolean;
};

export default function StaffPage() {
  const { user, applicationId } = useVendorDashboard();

  const [staff, setStaff] = useState<Staff[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    return onSnapshot(
      query(
        collection(db, "home_service_staff"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      ),
      (snap) => {
        setStaff(
          snap.docs.map((d) => ({
            id: d.id,
            name: String(d.data().name ?? ""),
            phone: String(d.data().phone ?? ""),
            skills: String(d.data().skills ?? ""),
            isActive: d.data().isActive !== false,
          }))
        );
        setLoading(false);
      },
      () => {
        setError("Unable to load staff.");
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const activeCount = useMemo(
    () => staff.filter((member) => member.isActive).length,
    [staff]
  );

  const inactiveCount = staff.length - activeCount;

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!user?.uid || !applicationId) {
      setError("Your vendor application could not be identified.");
      return;
    }

    if (name.trim().length < 2) {
      setError("Enter the staff member's name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    setSaving(true);

    try {
      await addDoc(collection(db, "home_service_staff"), {
        applicationId,
        ownerUid: user.uid,
        name: name.trim(),
        phone: phone.trim(),
        skills: skills.trim(),
        isActive: true,
        createdAt: serverTimestamp(),
      });

      setName("");
      setPhone("");
      setSkills("");
      setSuccess("Staff member added successfully.");
    } catch {
      setError("Unable to add this staff member.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStaff(member: Staff) {
    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "home_service_staff", member.id), {
        isActive: !member.isActive,
      });

      setSuccess(
        `${member.name} is now ${member.isActive ? "inactive" : "active"}.`
      );
    } catch {
      setError("Unable to update this staff member.");
    }
  }

  async function removeStaff(member: Staff) {
    if (!window.confirm(`Remove ${member.name}?`)) return;

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "home_service_staff", member.id));
      setSuccess(`${member.name} has been removed.`);
    } catch {
      setError("Unable to remove this staff member.");
    }
  }

  return (
    <main className="staff-page">
      <style jsx>{`
        .staff-page {
          min-height: 100%;
          padding: 28px;
          background: #f5f7fb;
          color: #07152d;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 13px;
          color: #f47719;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
        }

        .back-link:hover {
          text-decoration: underline;
        }

        .hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 26px;
          margin-bottom: 22px;
          border-radius: 17px;
          color: #fff;
          background: linear-gradient(115deg, #07152d, #17365f);
        }

        .hero-label {
          color: #ffad70;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .hero h1 {
          margin: 8px 0;
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 800;
        }

        .hero p {
          max-width: 620px;
          margin: 0;
          color: #d5deeb;
          font-size: 14px;
          line-height: 1.6;
        }

        .hero-icon {
          display: grid;
          place-items: center;
          width: 62px;
          height: 62px;
          flex-shrink: 0;
          border-radius: 16px;
          color: #ff9b50;
          background: rgba(255, 255, 255, 0.12);
          font-size: 28px;
        }

        .messages {
          margin-bottom: 16px;
        }

        .message {
          padding: 12px 14px;
          margin-bottom: 10px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.6;
        }

        .error {
          border: 1px solid #f0c3c3;
          color: #992525;
          background: #fff0f0;
        }

        .success {
          border: 1px solid #bfe5cd;
          color: #216c3f;
          background: #edfbf2;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }

        .stat-card {
          padding: 18px;
          border: 1px solid #e4eaf2;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .stat-label {
          color: #718096;
          font-size: 12px;
          font-weight: 600;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          border-radius: 10px;
          color: #f47719;
          background: #fff0e5;
          font-size: 17px;
        }

        .stat-value {
          margin-top: 10px;
          color: #07152d;
          font-size: 26px;
          font-weight: 800;
        }

        .stat-note {
          margin-top: 3px;
          color: #8792a3;
          font-size: 11px;
        }

        .panel {
          padding: 22px;
          margin-bottom: 22px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .panel-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .panel-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .panel-subtitle {
          margin: 6px 0 0;
          color: #7b8798;
          font-size: 12px;
          line-height: 1.5;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
          color: #34445c;
          font-size: 12px;
          font-weight: 700;
        }

        .field input {
          box-sizing: border-box;
          width: 100%;
          min-height: 43px;
          padding: 10px 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          outline: none;
          color: #07152d;
          background: #fff;
          font: inherit;
          font-size: 13px;
          font-weight: 400;
        }

        .field input:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.12);
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          margin-top: 20px;
          padding-top: 17px;
          border-top: 1px solid #edf0f5;
        }

        .primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 41px;
          padding: 10px 17px;
          border: 0;
          border-radius: 9px;
          color: #fff;
          background: #f47719;
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
        }

        .primary-button:hover {
          background: #df650d;
        }

        .primary-button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .staff-list {
          display: grid;
          gap: 12px;
        }

        .staff-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 16px;
          border: 1px solid #e7ecf3;
          border-radius: 12px;
          background: #fff;
        }

        .staff-info {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .avatar {
          display: grid;
          place-items: center;
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          border-radius: 13px;
          color: #f47719;
          background: #fff0e5;
          font-size: 17px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .staff-name-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
        }

        .staff-name {
          color: #07152d;
          font-size: 14px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .badge {
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .active-badge {
          color: #237a43;
          background: #e9f9ee;
        }

        .inactive-badge {
          color: #68778d;
          background: #edf0f5;
        }

        .staff-meta {
          margin-top: 5px;
          color: #718096;
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .staff-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 8px;
          flex-shrink: 0;
        }

        .secondary-button,
        .delete-button {
          padding: 9px 12px;
          border: 1px solid #dce3ed;
          border-radius: 8px;
          color: #34445c;
          background: #fff;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .secondary-button:hover {
          border-color: #f47719;
          color: #d96510;
        }

        .delete-button {
          border-color: #f2caca;
          color: #b42318;
          background: #fffafa;
        }

        .empty {
          padding: 42px 18px;
          border: 1px dashed #dce3ed;
          border-radius: 13px;
          color: #718096;
          background: #fff;
          text-align: center;
        }

        .empty-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          margin: 0 auto 13px;
          border-radius: 13px;
          color: #f47719;
          background: #fff0e5;
          font-size: 22px;
        }

        @media (max-width: 900px) {
          .form-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .staff-page {
            padding: 16px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            display: none;
          }

          .stats {
            gap: 9px;
          }

          .stat-card {
            padding: 13px;
          }

          .stat-value {
            font-size: 23px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .panel {
            padding: 16px;
          }

          .staff-item {
            align-items: flex-start;
            flex-direction: column;
          }

          .staff-actions {
            width: 100%;
            justify-content: flex-start;
          }
        }
      `}</style>

      <a href="/home-services" className="back-link">
        ← Home Services dashboard
      </a>

      <section className="hero">
        <div>
          <div className="hero-label">JUONE · HOME SERVICES</div>
          <h1>Manage your staff</h1>
          <p>
            Add technicians, manage their availability, and assign the right
            team member to each confirmed service job.
          </p>
        </div>
        <div className="hero-icon">♙</div>
      </section>

      <div className="messages">
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}
      </div>

      <section className="stats">
        {[
          {
            label: "Total staff",
            value: staff.length,
            icon: "♙",
            note: "All registered technicians",
          },
          {
            label: "Active staff",
            value: activeCount,
            icon: "✓",
            note: "Available for assignment",
          },
          {
            label: "Inactive staff",
            value: inactiveCount,
            icon: "◷",
            note: "Currently turned off",
          },
        ].map((item) => (
          <article className="stat-card" key={item.label}>
            <div className="stat-top">
              <span className="stat-label">{item.label}</span>
              <span className="stat-icon">{item.icon}</span>
            </div>
            <div className="stat-value">{item.value}</div>
            <div className="stat-note">{item.note}</div>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Add a staff member</h2>
            <p className="panel-subtitle">
              Enter your technician's details to add them to your team.
            </p>
          </div>
        </div>

        <form onSubmit={add}>
          <div className="form-grid">
            <label className="field">
              Full name *
              <input
                required
                value={name}
                maxLength={80}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter staff member's name"
              />
            </label>

            <label className="field">
              Mobile number *
              <input
                required
                type="tel"
                inputMode="numeric"
                value={phone}
                maxLength={10}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, ""))
                }
                placeholder="10-digit mobile number"
              />
            </label>

            <label className="field">
              Skills
              <input
                value={skills}
                maxLength={120}
                placeholder="AC repair, plumbing"
                onChange={(e) => setSkills(e.target.value)}
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              {saving ? "Adding..." : "+ Add staff member"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Your staff</h2>
            <p className="panel-subtitle">
              Manage your technicians and their availability for job
              assignments.
            </p>
          </div>
          <span className="staff-name">{staff.length} members</span>
        </div>

        {loading ? (
          <div className="empty">Loading staff...</div>
        ) : staff.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">♙</div>
            <h3 style={{ margin: "0 0 7px", color: "#07152d" }}>
              No staff members yet
            </h3>
            <p style={{ margin: 0 }}>
              Add your first technician using the form above.
            </p>
          </div>
        ) : (
          <div className="staff-list">
            {staff.map((member) => (
              <article key={member.id} className="staff-item">
                <div className="staff-info">
                  <div className="avatar">
                    {member.name.trim().charAt(0) || "S"}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div className="staff-name-row">
                      <span className="staff-name">{member.name}</span>
                      <span
                        className={`badge ${
                          member.isActive
                            ? "active-badge"
                            : "inactive-badge"
                        }`}
                      >
                        {member.isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </div>

                    <div className="staff-meta">
                      {member.phone}
                      {member.skills && ` · ${member.skills}`}
                    </div>
                  </div>
                </div>

                <div className="staff-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void toggleStaff(member)}
                  >
                    {member.isActive ? "Turn off" : "Turn on"}
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => void removeStaff(member)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
