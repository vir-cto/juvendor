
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
import {
  CANCELLATION_PRESETS,
  priceStay,
  type PricingRule,
} from "@/lib/stay/pricing";

type Property = {
  id: string;
  name: string;
  policyType: string;
};

type RoomType = {
  id: string;
  propertyId: string;
  name: string;
  basePricePerNight: number;
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const emptyRule = {
  roomTypeId: "ALL",
  label: "",
  kind: "WEEKEND" as "WEEKEND" | "RANGE",
  days: [5, 6],
  startDate: "",
  endDate: "",
  mode: "PERCENT_INCREASE" as "PERCENT_INCREASE" | "FIXED_PRICE",
  value: "",
};

export default function StayPricingPage() {
  const { user, applicationId } = useVendorDashboard();

  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<RoomType[]>([]);
  const [rules, setRules] = useState<
    (PricingRule & { propertyId: string })[]
  >([]);

  const [propertyId, setPropertyId] = useState("");
  const [policy, setPolicy] = useState("FLEXIBLE");
  const [rule, setRule] = useState(emptyRule);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [savingRule, setSavingRule] = useState(false);

  const [previewRoom, setPreviewRoom] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) return;

    const scope = [
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid),
    ];

    const stopProps = onSnapshot(
      query(collection(db, "stay_properties"), ...scope),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          name: String(d.data().name ?? ""),
          policyType: String(
            d.data().cancellationPolicy?.type ?? "FLEXIBLE"
          ),
        }));

        setProperties(list);
        setPropertyId((current) => current || list[0]?.id || "");
      },
      () => setError("Unable to load your properties.")
    );

    const stopRooms = onSnapshot(
      query(collection(db, "stay_room_types"), ...scope),
      (snap) => {
        setRooms(
          snap.docs.map((d) => ({
            id: d.id,
            propertyId: String(d.data().propertyId ?? ""),
            name: String(d.data().name ?? ""),
            basePricePerNight: Number(
              d.data().basePricePerNight ?? 0
            ),
          }))
        );
      },
      () => setError("Unable to load room types.")
    );

    const stopRules = onSnapshot(
      query(collection(db, "stay_pricing_rules"), ...scope),
      (snap) => {
        setRules(
          snap.docs.map((d) => {
            const x = d.data();

            return {
              id: d.id,
              propertyId: String(x.propertyId ?? ""),
              roomTypeId: String(x.roomTypeId ?? "ALL"),
              label: String(x.label ?? ""),
              kind: x.kind === "RANGE" ? "RANGE" : "WEEKEND",
              days: Array.isArray(x.days)
                ? x.days.map(Number)
                : [],
              startDate: String(x.startDate ?? ""),
              endDate: String(x.endDate ?? ""),
              mode:
                x.mode === "FIXED_PRICE"
                  ? "FIXED_PRICE"
                  : "PERCENT_INCREASE",
              value: Number(x.value ?? 0),
              isActive: x.isActive !== false,
            } as PricingRule & { propertyId: string };
          })
        );
      },
      () => setError("Unable to load pricing rules.")
    );

    return () => {
      stopProps();
      stopRooms();
      stopRules();
    };
  }, [user?.uid, applicationId]);

  useEffect(() => {
    const current = properties.find((p) => p.id === propertyId);

    if (current) {
      setPolicy(current.policyType);
    }
  }, [propertyId, properties]);

  const propertyRooms = rooms.filter(
    (room) => room.propertyId === propertyId
  );

  const propertyRules = rules.filter(
    (item) => item.propertyId === propertyId
  );

  const activeRules = propertyRules.filter(
    (item) => item.isActive
  ).length;

  async function savePolicy() {
    setError("");
    setSuccess("");

    if (!propertyId) {
      setError("Choose a property.");
      return;
    }

    setSavingPolicy(true);

    try {
      await updateDoc(doc(db, "stay_properties", propertyId), {
        cancellationPolicy: {
          type: policy,
          tiers: CANCELLATION_PRESETS[policy].tiers,
        },
        updatedAt: serverTimestamp(),
      });

      setSuccess("Cancellation policy saved.");
    } catch {
      setError("Unable to save the cancellation policy.");
    } finally {
      setSavingPolicy(false);
    }
  }

  async function addRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!user?.uid || !applicationId || !propertyId) {
      setError("Choose a property.");
      return;
    }

    const value = Number(rule.value);

    if (rule.label.trim().length < 2) {
      setError("Give the rule a name, for example Weekend or Diwali.");
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter a valid value.");
      return;
    }

    if (rule.mode === "PERCENT_INCREASE" && value > 300) {
      setError("The increase cannot exceed 300%.");
      return;
    }

    if (rule.kind === "WEEKEND" && rule.days.length === 0) {
      setError("Choose at least one day.");
      return;
    }

    if (
      rule.kind === "RANGE" &&
      (!rule.startDate ||
        !rule.endDate ||
        rule.endDate < rule.startDate)
    ) {
      setError("Choose a valid start and end date.");
      return;
    }

    setSavingRule(true);

    try {
      await addDoc(collection(db, "stay_pricing_rules"), {
        applicationId,
        ownerUid: user.uid,
        propertyId,
        roomTypeId: rule.roomTypeId,
        label: rule.label.trim(),
        kind: rule.kind,
        days: rule.kind === "WEEKEND" ? rule.days : [],
        startDate: rule.kind === "RANGE" ? rule.startDate : "",
        endDate: rule.kind === "RANGE" ? rule.endDate : "",
        mode: rule.mode,
        value,
        isActive: true,
        createdAt: serverTimestamp(),
      });

      setRule(emptyRule);
      setSuccess("Pricing rule added.");
    } catch {
      setError("Unable to save this rule.");
    } finally {
      setSavingRule(false);
    }
  }

  async function toggleRule(
    item: PricingRule & { propertyId: string }
  ) {
    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "stay_pricing_rules", item.id), {
        isActive: !item.isActive,
      });

      setSuccess(
        item.isActive
          ? "Pricing rule turned off."
          : "Pricing rule turned on."
      );
    } catch {
      setError("Unable to update this pricing rule.");
    }
  }

  async function removeRule(
    item: PricingRule & { propertyId: string }
  ) {
    if (!window.confirm(`Delete pricing rule "${item.label}"?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "stay_pricing_rules", item.id));
      setSuccess("Pricing rule deleted.");
    } catch {
      setError("Unable to delete this pricing rule.");
    }
  }

  const preview = useMemo(() => {
    const room = propertyRooms.find(
      (item) => item.id === previewRoom
    );

    if (!room || !checkIn || !checkOut) return null;

    return priceStay(
      room.basePricePerNight,
      propertyRules,
      checkIn,
      checkOut,
      room.id
    );
  }, [propertyRooms, propertyRules, previewRoom, checkIn, checkOut]);

  function toggleDay(day: number) {
    setRule((current) => ({
      ...current,
      days: current.days.includes(day)
        ? current.days.filter((item) => item !== day)
        : [...current.days, day].sort((a, b) => a - b),
    }));
  }

  return (
    <main className="pricing-page">
      <style jsx>{`
        .pricing-page {
          min-height: 100%;
          padding: 28px;
          color: #07152d;
          background: #f5f7fb;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 14px;
          color: #f47719;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
        }

        .hero {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 26px;
          margin-bottom: 22px;
          border-radius: 17px;
          color: white;
          background: linear-gradient(115deg, #07152d, #17365f);
        }

        .eyebrow {
          color: #ffad70;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .hero h1 {
          margin: 9px 0;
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
          background: rgba(255,255,255,.12);
          font-size: 27px;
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
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }

        .stat-card {
          padding: 18px;
          border: 1px solid #e4eaf2;
          border-radius: 13px;
          background: white;
          box-shadow: 0 3px 12px rgba(7,21,45,.035);
        }

        .stat-label {
          color: #718096;
          font-size: 12px;
          font-weight: 600;
        }

        .stat-value {
          margin: 10px 0 3px;
          color: #07152d;
          font-size: 27px;
          font-weight: 800;
        }

        .stat-note {
          color: #8792a3;
          font-size: 11px;
        }

        .stat-icon {
          float: right;
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          border-radius: 10px;
          color: #f47719;
          background: #fff0e5;
          font-size: 17px;
        }

        .section-card {
          padding: 22px;
          margin-bottom: 20px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: white;
          box-shadow: 0 3px 12px rgba(7,21,45,.035);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 18px;
        }

        .section-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .section-subtitle {
          margin: 6px 0 0;
          color: #8792a3;
          font-size: 12px;
          line-height: 1.6;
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
          background: white;
          font: inherit;
          font-size: 13px;
        }

        .field input:focus,
        .field select:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244,119,25,.12);
        }

        .property-field {
          max-width: 420px;
          margin-bottom: 22px;
        }

        .policy-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .policy-option {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          padding: 15px;
          border: 1px solid #e4eaf2;
          border-radius: 11px;
          background: #fff;
          cursor: pointer;
        }

        .policy-option.selected {
          border-color: #f47719;
          background: #fff8f2;
        }

        .policy-option input {
          margin-top: 3px;
          accent-color: #f47719;
        }

        .policy-name {
          color: #07152d;
          font-size: 13px;
          font-weight: 800;
        }

        .policy-summary {
          margin-top: 5px;
          color: #718096;
          font-size: 11px;
          line-height: 1.6;
        }

        .policy-note {
          padding: 12px;
          margin-top: 16px;
          border-radius: 9px;
          color: #465a75;
          background: #eef3f9;
          font-size: 12px;
          line-height: 1.6;
        }

        .primary-button,
        .secondary-button,
        .danger-button {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          min-height: 39px;
          padding: 9px 14px;
          border-radius: 9px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 750;
        }

        .primary-button {
          border: 0;
          color: white;
          background: #f47719;
        }

        .primary-button:hover {
          background: #df650d;
        }

        .primary-button:disabled {
          cursor: not-allowed;
          opacity: .6;
        }

        .secondary-button {
          border: 1px solid #dce3ed;
          color: #34445c;
          background: white;
        }

        .danger-button {
          border: 1px solid #f0c7c7;
          color: #a52c2c;
          background: #fff5f5;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .days {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .day-button {
          min-width: 48px;
          min-height: 36px;
          padding: 7px 10px;
          border: 1px solid #dce3ed;
          border-radius: 8px;
          color: #465a75;
          background: white;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
        }

        .day-button.selected {
          border-color: #f47719;
          color: #b9580b;
          background: #fff0e5;
        }

        .rule-list {
          display: grid;
          gap: 11px;
          margin-top: 22px;
        }

        .rule-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          padding: 15px;
          border: 1px solid #e4eaf2;
          border-radius: 11px;
          background: #fff;
        }

        .rule-name {
          color: #07152d;
          font-size: 14px;
          font-weight: 800;
        }

        .rule-detail {
          margin-top: 6px;
          color: #718096;
          font-size: 11px;
          line-height: 1.6;
        }

        .rule-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          flex-shrink: 0;
        }

        .badge {
          display: inline-block;
          padding: 5px 9px;
          margin-left: 7px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .on {
          color: #237a43;
          background: #e9f9ee;
        }

        .off {
          color: #8b5a12;
          background: #fff4d9;
        }

        .preview-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .preview-results {
          margin-top: 20px;
          padding: 16px;
          border: 1px solid #e4eaf2;
          border-radius: 12px;
          background: #f8fafd;
        }

        .preview-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 11px 0;
          border-bottom: 1px solid #e8edf4;
          color: #34445c;
          font-size: 12px;
        }

        .preview-row:last-child {
          border-bottom: 0;
        }

        .preview-row strong {
          color: #07152d;
          font-size: 13px;
        }

        .rule-tag {
          display: inline-block;
          padding: 4px 7px;
          margin-left: 6px;
          border-radius: 6px;
          color: #a9510c;
          background: #fff0e5;
          font-size: 10px;
        }

        .total-row {
          margin-top: 6px;
          padding-top: 15px;
          border-top: 2px solid #dce3ed;
          font-size: 14px;
          font-weight: 800;
        }

        .empty {
          padding: 25px 16px;
          border: 1px dashed #dce3ed;
          border-radius: 11px;
          color: #718096;
          text-align: center;
          font-size: 12px;
          line-height: 1.7;
        }

        @media (max-width: 850px) {
          .stats {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .preview-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 650px) {
          .pricing-page {
            padding: 16px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            display: none;
          }

          .section-card {
            padding: 16px;
          }

          .policy-list,
          .form-grid,
          .preview-grid {
            grid-template-columns: 1fr;
          }

          .rule-item {
            align-items: flex-start;
            flex-direction: column;
          }

          .rule-actions {
            justify-content: flex-start;
          }
        }

        @media (max-width: 430px) {
          .stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <a href="/stay" className="back-link">
        ← Stay Dashboard
      </a>

      <section className="hero">
        <div>
          <div className="eyebrow">JUONE · STAY / PRICING</div>
          <h1>Rates & Cancellation Policy</h1>
          <p>
            Manage cancellation policies and customize room prices for
            weekends, festivals and seasonal dates. Preview the nightly
            price breakdown before applying your rules.
          </p>
        </div>
        <div className="hero-icon">₹</div>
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
          <span className="stat-icon">⌂</span>
          <div className="stat-label">Properties</div>
          <div className="stat-value">{properties.length}</div>
          <div className="stat-note">Your registered properties</div>
        </article>

        <article className="stat-card">
          <span className="stat-icon">▦</span>
          <div className="stat-label">Room types</div>
          <div className="stat-value">{propertyRooms.length}</div>
          <div className="stat-note">For the selected property</div>
        </article>

        <article className="stat-card">
          <span className="stat-icon">↗</span>
          <div className="stat-label">Active pricing rules</div>
          <div className="stat-value">{activeRules}</div>
          <div className="stat-note">Currently applied rules</div>
        </article>
      </section>

      <section className="section-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">Select property</h2>
            <p className="section-subtitle">
              Choose the property whose pricing and cancellation policy
              you want to manage.
            </p>
          </div>
        </div>

        <div className="field property-field">
          <label htmlFor="selected-property">Property</label>
          <select
            id="selected-property"
            value={propertyId}
            onChange={(e) => {
              setPropertyId(e.target.value);
              setPreviewRoom("");
              setSuccess("");
              setError("");
            }}
          >
            <option value="">Select a property</option>
            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
              </option>
            ))}
          </select>
        </div>

        {properties.length === 0 && (
          <div className="empty">
            No properties found. Add a property before configuring
            pricing.
          </div>
        )}
      </section>

      {propertyId && (
        <>
          <section className="section-card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Cancellation policy</h2>
                <p className="section-subtitle">
                  Choose how cancellations and refunds are handled
                  for this property.
                </p>
              </div>
            </div>

            <div className="policy-list">
              {Object.entries(CANCELLATION_PRESETS).map(
                ([key, preset]) => (
                  <label
                    key={key}
                    className={`policy-option ${
                      policy === key ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="policy"
                      checked={policy === key}
                      onChange={() => setPolicy(key)}
                    />

                    <span>
                      <span className="policy-name">
                        {preset.label}
                      </span>
                      <div className="policy-summary">
                        {preset.summary}
                      </div>
                    </span>
                  </label>
                )
              )}
            </div>

            <div className="policy-note">
              If you cancel a booking yourself, the guest always
              receives a full refund.
            </div>

            <div style={{ marginTop: 17 }}>
              <button
                type="button"
                className="primary-button"
                onClick={() => void savePolicy()}
                disabled={savingPolicy}
              >
                {savingPolicy ? "Saving..." : "Save cancellation policy"}
              </button>
            </div>
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Add pricing rule</h2>
                <p className="section-subtitle">
                  Set a weekend price or a special price for a festival,
                  holiday or peak season.
                </p>
              </div>
            </div>

            <form onSubmit={addRule}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="rule-name">Rule name *</label>
                  <input
                    id="rule-name"
                    value={rule.label}
                    maxLength={60}
                    placeholder="Weekend / Diwali"
                    onChange={(e) =>
                      setRule({ ...rule, label: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="rule-room">Applies to</label>
                  <select
                    id="rule-room"
                    value={rule.roomTypeId}
                    onChange={(e) =>
                      setRule({
                        ...rule,
                        roomTypeId: e.target.value,
                      })
                    }
                  >
                    <option value="ALL">All room types</option>
                    {propertyRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="rule-kind">Rule type</label>
                  <select
                    id="rule-kind"
                    value={rule.kind}
                    onChange={(e) =>
                      setRule({
                        ...rule,
                        kind: e.target.value as "WEEKEND" | "RANGE",
                      })
                    }
                  >
                    <option value="WEEKEND">
                      Repeats weekly
                    </option>
                    <option value="RANGE">
                      Specific date range
                    </option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="rule-mode">Price adjustment</label>
                  <select
                    id="rule-mode"
                    value={rule.mode}
                    onChange={(e) =>
                      setRule({
                        ...rule,
                        mode: e.target.value as
                          | "PERCENT_INCREASE"
                          | "FIXED_PRICE",
                      })
                    }
                  >
                    <option value="PERCENT_INCREASE">
                      Increase by percentage
                    </option>
                    <option value="FIXED_PRICE">
                      Set fixed price per night
                    </option>
                  </select>
                </div>

                {rule.kind === "RANGE" && (
                  <>
                    <div className="field">
                      <label htmlFor="rule-start">Start date *</label>
                      <input
                        id="rule-start"
                        type="date"
                        value={rule.startDate}
                        onChange={(e) =>
                          setRule({
                            ...rule,
                            startDate: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="rule-end">End date *</label>
                      <input
                        id="rule-end"
                        type="date"
                        min={rule.startDate || undefined}
                        value={rule.endDate}
                        onChange={(e) =>
                          setRule({
                            ...rule,
                            endDate: e.target.value,
                          })
                        }
                      />
                    </div>
                  </>
                )}

                <div className="field">
                  <label htmlFor="rule-value">
                    {rule.mode === "PERCENT_INCREASE"
                      ? "Increase (%)"
                      : "Price per night (₹)"}
                  </label>
                  <input
                    id="rule-value"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={rule.value}
                    onChange={(e) =>
                      setRule({ ...rule, value: e.target.value })
                    }
                    placeholder={
                      rule.mode === "PERCENT_INCREASE"
                        ? "e.g. 20"
                        : "e.g. 3000"
                    }
                  />
                </div>
              </div>

              {rule.kind === "WEEKEND" && (
                <div style={{ marginTop: 20 }}>
                  <div className="field">
                    <label>Select applicable days *</label>
                    <div className="days">
                      {DAYS.map((name, day) => (
                        <button
                          key={name}
                          type="button"
                          className={`day-button ${
                            rule.days.includes(day) ? "selected" : ""
                          }`}
                          aria-pressed={rule.days.includes(day)}
                          onClick={() => toggleDay(day)}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div style={{ marginTop: 22 }}>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingRule}
                >
                  {savingRule ? "Adding..." : "+ Add pricing rule"}
                </button>
              </div>
            </form>

            <div className="rule-list">
              <div className="section-header" style={{ marginBottom: 4 }}>
                <div>
                  <h3 className="section-title">
                    Existing pricing rules
                  </h3>
                  <p className="section-subtitle">
                    Manage the rules configured for this property.
                  </p>
                </div>
              </div>

              {propertyRules.length === 0 ? (
                <div className="empty">
                  No pricing rules added yet. Create your first rule
                  above.
                </div>
              ) : (
                propertyRules.map((item) => (
                  <article key={item.id} className="rule-item">
                    <div>
                      <div className="rule-name">
                        {item.label}
                        <span
                          className={`badge ${
                            item.isActive ? "on" : "off"
                          }`}
                        >
                          {item.isActive ? "ON" : "OFF"}
                        </span>
                      </div>

                      <div className="rule-detail">
                        {item.kind === "WEEKEND"
                          ? item.days
                              .map((day) => DAYS[day])
                              .join(", ")
                          : `${item.startDate} to ${item.endDate}`}
                        {" · "}
                        {item.mode === "PERCENT_INCREASE"
                          ? `+${item.value}%`
                          : `₹${item.value} per night`}
                        {" · "}
                        {item.roomTypeId === "ALL"
                          ? "All rooms"
                          : propertyRooms.find(
                              (room) => room.id === item.roomTypeId
                            )?.name ?? "Room type"}
                      </div>
                    </div>

                    <div className="rule-actions">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => void toggleRule(item)}
                      >
                        {item.isActive ? "Turn off" : "Turn on"}
                      </button>

                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => void removeRule(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Price preview</h2>
                <p className="section-subtitle">
                  Select a room and dates to see how your pricing rules
                  affect each night and the total stay price.
                </p>
              </div>
            </div>

            <div className="preview-grid">
              <div className="field">
                <label htmlFor="preview-room">Room type</label>
                <select
                  id="preview-room"
                  value={previewRoom}
                  onChange={(e) => setPreviewRoom(e.target.value)}
                >
                  <option value="">Select room type</option>
                  {propertyRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="preview-checkin">Check-in</label>
                <input
                  id="preview-checkin"
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="preview-checkout">Check-out</label>
                <input
                  id="preview-checkout"
                  type="date"
                  min={checkIn || undefined}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                />
              </div>
            </div>

            {preview && (
              <div className="preview-results">
                {preview.nights.map((night) => (
                  <div key={night.date} className="preview-row">
                    <span>
                      {night.date}
                      {night.ruleLabel && (
                        <span className="rule-tag">
                          {night.ruleLabel}
                        </span>
                      )}
                    </span>
                    <strong>
                      ₹{night.price.toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}

                <div className="preview-row total-row">
                  <span>
                    Total ({preview.nights.length} night(s))
                  </span>
                  <strong>
                    ₹{preview.total.toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            )}

            {!preview && (
              <div className="empty" style={{ marginTop: 18 }}>
                Select a room type, check-in date and check-out date
                to calculate your stay price.
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
