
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

type Property = {
  id: string;
  name: string;
};

type RoomType = {
  id: string;
  propertyId: string;
  propertyName: string;
  name: string;
  bedType: string;
  maxGuests: number;
  roomCount: number;
  basePricePerNight: number;
  extraGuestCharge: number;
  isActive: boolean;
};

const BED_TYPES = ["Single", "Double", "Queen", "King", "Twin", "Bunk"];

const emptyForm = {
  propertyId: "",
  name: "",
  bedType: "Double",
  maxGuests: "2",
  roomCount: "1",
  basePricePerNight: "",
  extraGuestCharge: "0",
};

export default function RoomTypesPage() {
  const { user, applicationId } = useVendorDashboard();

  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<RoomType[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setProperties([]);
      setRooms([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const scope = [
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid),
    ];

    const stopProperties = onSnapshot(
      query(collection(db, "stay_properties"), ...scope),
      (snap) => {
        setProperties(
          snap.docs.map((d) => ({
            id: d.id,
            name: String(d.data().name ?? ""),
          }))
        );
      },
      () => setError("Unable to load properties.")
    );

    const stopRooms = onSnapshot(
      query(collection(db, "stay_room_types"), ...scope),
      (snap) => {
        setRooms(
          snap.docs.map((d) => {
            const x = d.data();

            return {
              id: d.id,
              propertyId: String(x.propertyId ?? ""),
              propertyName: String(x.propertyName ?? ""),
              name: String(x.name ?? ""),
              bedType: String(x.bedType ?? ""),
              maxGuests: Number(x.maxGuests ?? 1),
              roomCount: Number(x.roomCount ?? 1),
              basePricePerNight: Number(x.basePricePerNight ?? 0),
              extraGuestCharge: Number(x.extraGuestCharge ?? 0),
              isActive: x.isActive !== false,
            };
          })
        );

        setLoading(false);
      },
      () => {
        setError("Unable to load room types.");
        setLoading(false);
      }
    );

    return () => {
      stopProperties();
      stopRooms();
    };
  }, [user?.uid, applicationId]);

  const filteredRooms = useMemo(() => {
    const term = search.trim().toLowerCase();

    return rooms.filter((room) => {
      const matchesSearch =
        !term ||
        room.name.toLowerCase().includes(term) ||
        room.propertyName.toLowerCase().includes(term) ||
        room.bedType.toLowerCase().includes(term);

      const matchesProperty =
        propertyFilter === "ALL" ||
        room.propertyId === propertyFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && room.isActive) ||
        (statusFilter === "INACTIVE" && !room.isActive);

      return matchesSearch && matchesProperty && matchesStatus;
    });
  }, [rooms, search, propertyFilter, statusFilter]);

  const activeCount = rooms.filter((room) => room.isActive).length;
  const inactiveCount = rooms.length - activeCount;

  const totalRooms = rooms.reduce(
    (total, room) => total + room.roomCount,
    0
  );

  const totalCapacity = rooms.reduce(
    (total, room) => total + room.roomCount * room.maxGuests,
    0
  );

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(false);
    setError("");
  }

  function startEdit(room: RoomType) {
    setEditingId(room.id);

    setForm({
      propertyId: room.propertyId,
      name: room.name,
      bedType: room.bedType || "Double",
      maxGuests: String(room.maxGuests),
      roomCount: String(room.roomCount),
      basePricePerNight: String(room.basePricePerNight),
      extraGuestCharge: String(room.extraGuestCharge),
    });

    setFormOpen(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!user?.uid || !applicationId) {
      setError("Your vendor application could not be identified.");
      return;
    }

    const property = properties.find(
      (p) => p.id === form.propertyId
    );

    const maxGuests = Number(form.maxGuests);
    const roomCount = Number(form.roomCount);
    const basePrice = Number(form.basePricePerNight);
    const extra = Number(form.extraGuestCharge || 0);

    if (!property) {
      setError("Choose a property.");
      return;
    }

    if (form.name.trim().length < 2) {
      setError("Enter a room type name, for example Deluxe AC.");
      return;
    }

    if (!Number.isInteger(maxGuests) || maxGuests < 1) {
      setError("Guests per room must be at least 1.");
      return;
    }

    if (!Number.isInteger(roomCount) || roomCount < 1) {
      setError("Number of rooms must be at least 1.");
      return;
    }

    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      setError("Enter a valid price per night.");
      return;
    }

    if (!Number.isFinite(extra) || extra < 0) {
      setError("Extra guest charge cannot be negative.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        applicationId,
        ownerUid: user.uid,
        propertyId: property.id,
        propertyName: property.name,
        name: form.name.trim(),
        bedType: form.bedType,
        maxGuests,
        roomCount,
        basePricePerNight: basePrice,
        basePricePerNightPaise: Math.round(basePrice * 100),
        extraGuestCharge: extra,
        extraGuestChargePaise: Math.round(extra * 100),
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(
          doc(db, "stay_room_types", editingId),
          payload
        );

        setSuccess("Room type updated.");
      } else {
        await addDoc(collection(db, "stay_room_types"), {
          ...payload,
          isActive: true,
          createdAt: serverTimestamp(),
        });

        setSuccess("Room type added.");
      }

      setForm(emptyForm);
      setEditingId(null);
      setFormOpen(false);
    } catch {
      setError("Unable to save this room type.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(room: RoomType) {
    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "stay_room_types", room.id), {
        isActive: !room.isActive,
        updatedAt: serverTimestamp(),
      });

      setSuccess(
        room.isActive
          ? "Room type deactivated."
          : "Room type activated."
      );
    } catch {
      setError("Unable to update this room type.");
    }
  }

  async function remove(room: RoomType) {
    if (
      !window.confirm(
        `Delete "${room.name}"? Existing bookings are not affected.`
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "stay_room_types", room.id));
      setSuccess("Room type deleted.");
    } catch {
      setError("Unable to delete this room type.");
    }
  }

  return (
    <main className="rooms-page">
      <style jsx>{`
        .rooms-page {
          min-height: 100%;
          padding: 28px;
          color: #07152d;
          background: #f5f7fb;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 12px;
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

        .eyebrow {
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
          max-width: 680px;
          margin: 0;
          color: #d5deeb;
          font-size: 13px;
          line-height: 1.7;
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

        .primary-button,
        .secondary-button,
        .danger-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 39px;
          padding: 9px 14px;
          border-radius: 9px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 750;
        }

        .primary-button {
          border: 0;
          color: #fff;
          background: #f47719;
        }

        .primary-button:hover {
          background: #df650d;
        }

        .primary-button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .secondary-button {
          border: 1px solid #dce3ed;
          color: #34445c;
          background: #fff;
        }

        .danger-button {
          border: 1px solid #f0c7c7;
          color: #a52c2c;
          background: #fff5f5;
        }

        .message {
          padding: 12px 14px;
          margin-bottom: 15px;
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
          grid-template-columns: repeat(4, minmax(0, 1fr));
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
          margin: 10px 0 0;
          color: #07152d;
          font-size: 27px;
          font-weight: 800;
        }

        .stat-note {
          margin-top: 3px;
          color: #8792a3;
          font-size: 11px;
        }

        .form-card,
        .list-card {
          padding: 22px;
          margin-bottom: 22px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .form-header,
        .list-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .form-title,
        .list-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .form-subtitle,
        .list-subtitle {
          margin: 6px 0 0;
          color: #8792a3;
          font-size: 12px;
          line-height: 1.6;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .field label {
          color: #34445c;
          font-size: 12px;
          font-weight: 700;
        }

        .field input,
        .field select {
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
        }

        .field input:focus,
        .field select:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.12);
        }

        .field-hint {
          color: #8792a3;
          font-size: 11px;
        }

        .form-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid #edf0f5;
        }

        .toolbar {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(170px, 220px) minmax(140px, 180px) auto;
          gap: 10px;
          align-items: center;
          margin-bottom: 18px;
        }

        .search,
        .filter {
          box-sizing: border-box;
          width: 100%;
          min-height: 42px;
          padding: 10px 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          outline: none;
          color: #07152d;
          background: #fff;
          font-size: 12px;
        }

        .search:focus,
        .filter:focus {
          border-color: #f47719;
        }

        .count {
          color: #718096;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .room-list {
          display: grid;
          gap: 12px;
        }

        .room-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 17px;
          border: 1px solid #e4eaf2;
          border-radius: 12px;
          background: #fff;
        }

        .room-main {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          min-width: 0;
        }

        .room-icon {
          display: grid;
          place-items: center;
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          border-radius: 12px;
          color: #f47719;
          background: #fff0e5;
          font-size: 21px;
        }

        .room-info {
          min-width: 0;
        }

        .room-name {
          margin: 0;
          color: #07152d;
          font-size: 15px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .room-property {
          margin-top: 5px;
          color: #718096;
          font-size: 12px;
        }

        .room-details {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 10px;
        }

        .detail-chip {
          padding: 6px 9px;
          border-radius: 20px;
          color: #465a75;
          background: #eef3f9;
          font-size: 10px;
          font-weight: 650;
        }

        .room-price {
          margin-top: 10px;
          color: #07152d;
          font-size: 15px;
          font-weight: 800;
        }

        .extra-price {
          color: #8792a3;
          font-size: 11px;
          font-weight: 500;
        }

        .room-right {
          display: flex;
          align-items: flex-end;
          flex-direction: column;
          gap: 12px;
          flex-shrink: 0;
        }

        .status {
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .active {
          color: #237a43;
          background: #e9f9ee;
        }

        .inactive {
          color: #8b5a12;
          background: #fff4d9;
        }

        .room-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 7px;
        }

        .empty {
          padding: 42px 18px;
          border: 1px dashed #dce3ed;
          border-radius: 12px;
          color: #718096;
          background: #fff;
          text-align: center;
          font-size: 13px;
          line-height: 1.7;
        }

        .empty-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          margin: 0 auto 12px;
          border-radius: 13px;
          color: #f47719;
          background: #fff0e5;
          font-size: 23px;
        }

        @media (max-width: 1000px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .toolbar {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .count {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 650px) {
          .rooms-page {
            padding: 16px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            display: none;
          }

          .form-card,
          .list-card {
            padding: 16px;
          }

          .form-grid,
          .toolbar {
            grid-template-columns: 1fr;
          }

          .count {
            grid-column: auto;
          }

          .room-item {
            align-items: stretch;
            flex-direction: column;
          }

          .room-right {
            align-items: flex-start;
          }

          .room-actions {
            justify-content: flex-start;
          }
        }

        @media (max-width: 430px) {
          .stats {
            grid-template-columns: 1fr;
          }

          .form-actions .primary-button,
          .form-actions .secondary-button {
            flex: 1;
          }
        }
      `}</style>

      <a href="/stay" className="back-link">
        ← Stay Dashboard
      </a>

      <section className="hero">
        <div>
          <div className="eyebrow">JUONE · STAY / ROOM MANAGEMENT</div>
          <h1>Manage Room Types</h1>
          <p>
            Organize rooms by type, property, bed configuration, guest
            capacity and nightly pricing. Manage your room inventory in one
            place.
          </p>
        </div>
        <div className="hero-icon">▦</div>
      </section>

      {error && (
        <div className="message error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="message success" role="status">
          {success}
        </div>
      )}

      <section className="stats">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Room types</span>
            <span className="stat-icon">▦</span>
          </div>
          <p className="stat-value">{rooms.length}</p>
          <div className="stat-note">Configured room categories</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total rooms</span>
            <span className="stat-icon">⌂</span>
          </div>
          <p className="stat-value">{totalRooms}</p>
          <div className="stat-note">Across all room types</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Active room types</span>
            <span className="stat-icon">✓</span>
          </div>
          <p className="stat-value">{activeCount}</p>
          <div className="stat-note">Currently enabled</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Guest capacity</span>
            <span className="stat-icon">♙</span>
          </div>
          <p className="stat-value">{totalCapacity}</p>
          <div className="stat-note">
            Combined capacity across configured rooms
          </div>
        </article>
      </section>

      <div style={{ marginBottom: 20 }}>
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            if (formOpen && !editingId) {
              resetForm();
            } else {
              setForm(emptyForm);
              setEditingId(null);
              setFormOpen(true);
              setError("");
              setSuccess("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          disabled={properties.length === 0}
        >
          {formOpen && !editingId ? "Close form" : "+ Add room type"}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-header">
            <div>
              <h2 className="form-title">
                {editingId ? "Edit room type" : "Add a room type"}
              </h2>
              <p className="form-subtitle">
                Enter the room configuration and pricing details.
              </p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
              disabled={saving}
            >
              Close
            </button>
          </div>

          {properties.length === 0 ? (
            <div className="empty">
              Add a property first from the Properties page.
            </div>
          ) : (
            <>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="room-property">Property *</label>
                  <select
                    id="room-property"
                    required
                    value={form.propertyId}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        propertyId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select a property</option>
                    {properties.map((property) => (
                      <option key={property.id} value={property.id}>
                        {property.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="room-name">Room type name *</label>
                  <input
                    id="room-name"
                    required
                    minLength={2}
                    maxLength={80}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="e.g. Deluxe AC"
                  />
                </div>

                <div className="field">
                  <label htmlFor="room-bed">Bed type</label>
                  <select
                    id="room-bed"
                    value={form.bedType}
                    onChange={(e) =>
                      setForm({ ...form, bedType: e.target.value })
                    }
                  >
                    {BED_TYPES.map((bed) => (
                      <option key={bed} value={bed}>
                        {bed}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="room-guests">Guests per room *</label>
                  <input
                    id="room-guests"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.maxGuests}
                    onChange={(e) =>
                      setForm({ ...form, maxGuests: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="room-count">
                    Number of rooms of this type *
                  </label>
                  <input
                    id="room-count"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.roomCount}
                    onChange={(e) =>
                      setForm({ ...form, roomCount: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="room-price">
                    Price per night (₹) *
                  </label>
                  <input
                    id="room-price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={form.basePricePerNight}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        basePricePerNight: e.target.value,
                      })
                    }
                    placeholder="e.g. 2500"
                  />
                </div>

                <div className="field">
                  <label htmlFor="room-extra">
                    Extra guest charge (₹)
                  </label>
                  <input
                    id="room-extra"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.extraGuestCharge}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        extraGuestCharge: e.target.value,
                      })
                    }
                  />
                  <span className="field-hint">
                    Enter 0 if there is no extra guest charge.
                  </span>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Add room type"}
                </button>
              </div>
            </>
          )}
        </form>
      )}

      <section className="list-card">
        <div className="list-header">
          <div>
            <h2 className="list-title">Your room types</h2>
            <p className="list-subtitle">
              View and manage room configurations across your properties.
            </p>
          </div>
        </div>

        <div className="toolbar">
          <input
            className="search"
            aria-label="Search room types"
            placeholder="Search room or property..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="filter"
            aria-label="Filter by property"
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
          >
            <option value="ALL">All properties</option>
            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
              </option>
            ))}
          </select>

          <select
            className="filter"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <span className="count">
            {filteredRooms.length} room types
          </span>
        </div>

        {loading ? (
          <div className="empty">Loading room types...</div>
        ) : rooms.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">▦</div>
            <strong style={{ color: "#07152d" }}>
              No room types yet
            </strong>
            <p>
              Add a property first, then create your first room type.
            </p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="empty">
            No room types match your search or filters.
          </div>
        ) : (
          <div className="room-list">
            {filteredRooms.map((room) => (
              <article className="room-item" key={room.id}>
                <div className="room-main">
                  <div className="room-icon">▦</div>

                  <div className="room-info">
                    <h3 className="room-name">{room.name}</h3>

                    <div className="room-property">
                      {room.propertyName}
                    </div>

                    <div className="room-details">
                      <span className="detail-chip">
                        {room.bedType} bed
                      </span>
                      <span className="detail-chip">
                        {room.maxGuests} guests / room
                      </span>
                      <span className="detail-chip">
                        {room.roomCount} rooms
                      </span>
                    </div>

                    <div className="room-price">
                      ₹{room.basePricePerNight.toLocaleString("en-IN")}{" "}
                      <span className="extra-price">per night</span>

                      {room.extraGuestCharge > 0 && (
                        <span className="extra-price">
                          {" "}· Extra guest ₹
                          {room.extraGuestCharge.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="room-right">
                  <span
                    className={`status ${
                      room.isActive ? "active" : "inactive"
                    }`}
                  >
                    {room.isActive ? "ACTIVE" : "INACTIVE"}
                  </span>

                  <div className="room-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => startEdit(room)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => void toggle(room)}
                    >
                      {room.isActive ? "Turn off" : "Turn on"}
                    </button>

                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => void remove(room)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {inactiveCount > 0 && (
        <p
          style={{
            marginTop: 12,
            color: "#8792a3",
            fontSize: 11,
          }}
        >
          {inactiveCount} inactive room type(s).
        </p>
      )}
    </main>
  );
}
