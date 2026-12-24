
"use client";

import Link from "next/link";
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

type PropertyOption = {
  id: string;
  name: string;
};

type StayPackage = {
  id: string;
  applicationId: string;
  ownerUid: string;
  catalogType: string;
  propertyId: string;
  propertyName: string;
  name: string;
  packageType: string;
  description: string;
  durationNights: number;
  guestCapacity: number;
  pricePaise: number;
  originalPricePaise: number;
  inclusions: string[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: string;
};

const PACKAGE_TYPES = [
  "Weekend Stay",
  "Family Package",
  "Honeymoon Package",
  "Business Stay",
  "Extended Stay",
  "Holiday Package",
  "Room Only",
  "Bed and Breakfast",
  "Other",
];

const INCLUSION_OPTIONS = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Wi-Fi",
  "Airport Transfer",
  "Parking",
  "Sightseeing",
  "Welcome Drink",
  "Late Checkout",
  "Room Service",
];

const initialForm = {
  propertyId: "",
  name: "",
  packageType: "Weekend Stay",
  description: "",
  durationNights: "1",
  guestCapacity: "2",
  priceRupees: "",
  originalPriceRupees: "",
  inclusions: [] as string[],
  startDate: "",
  endDate: "",
  isActive: false,
};

function toPaise(value: string) {
  return Math.round(Number(value) * 100);
}

function formatRupees(amountPaise: number) {
  return `₹${(amountPaise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function StayPackagesPage() {
  const { user, applicationId } = useVendorDashboard();

  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [packages, setPackages] = useState<StayPackage[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    const propertyQuery = query(
      collection(db, "stay_properties"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const packageQuery = query(
      collection(db, "stay_packages"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const unsubscribeProperties = onSnapshot(
      propertyQuery,
      (snapshot) => {
        setProperties(
          snapshot.docs.map((item) => ({
            id: item.id,
            name: String(item.data().name ?? "Unnamed property"),
          }))
        );
      },
      () => setError("Unable to load your properties.")
    );

    const unsubscribePackages = onSnapshot(
      packageQuery,
      (snapshot) => {
        setPackages(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              catalogType: String(data.catalogType ?? ""),
              propertyId: String(data.propertyId ?? ""),
              propertyName: String(data.propertyName ?? ""),
              name: String(data.name ?? ""),
              packageType: String(data.packageType ?? "Other"),
              description: String(data.description ?? ""),
              durationNights: Number(data.durationNights ?? 1),
              guestCapacity: Number(data.guestCapacity ?? 1),
              pricePaise: Number(data.pricePaise ?? 0),
              originalPricePaise: Number(data.originalPricePaise ?? 0),
              inclusions: Array.isArray(data.inclusions)
                ? data.inclusions.filter(
                    (value): value is string => typeof value === "string"
                  )
                : [],
              startDate: String(data.startDate ?? ""),
              endDate: String(data.endDate ?? ""),
              isActive: data.isActive === true,
              status: String(data.status ?? "DRAFT"),
            };
          })
        );

        setLoading(false);
      },
      () => {
        setError("Unable to load stay packages.");
        setLoading(false);
      }
    );

    return () => {
      unsubscribeProperties();
      unsubscribePackages();
    };
  }, [user?.uid, applicationId]);

  const filteredPackages = useMemo(() => {
    const term = search.trim().toLowerCase();

    return packages.filter((item) => {
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.propertyName.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.packageType.toLowerCase().includes(term);

      const matchesType =
        typeFilter === "ALL" || item.packageType === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [packages, search, typeFilter]);

  const draftCount = packages.filter((item) => !item.isActive).length;
  const activeCount = packages.filter((item) => item.isActive).length;

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setFormOpen(false);
    setError("");
  }

  function openNewForm() {
    setForm({
      ...initialForm,
      propertyId: properties[0]?.id ?? "",
    });
    setEditingId(null);
    setFormOpen(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editPackage(item: StayPackage) {
    setForm({
      propertyId: item.propertyId,
      name: item.name,
      packageType: item.packageType,
      description: item.description,
      durationNights: String(item.durationNights),
      guestCapacity: String(item.guestCapacity),
      priceRupees: (item.pricePaise / 100).toFixed(2),
      originalPriceRupees:
        item.originalPricePaise > 0
          ? (item.originalPricePaise / 100).toFixed(2)
          : "",
      inclusions: item.inclusions,
      startDate: item.startDate,
      endDate: item.endDate,
      isActive: item.isActive,
    });

    setEditingId(item.id);
    setFormOpen(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleInclusion(inclusion: string) {
    setForm((current) => ({
      ...current,
      inclusions: current.inclusions.includes(inclusion)
        ? current.inclusions.filter((item) => item !== inclusion)
        : [...current.inclusions, inclusion],
    }));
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
      (item) => item.id === form.propertyId
    );

    const durationNights = Number(form.durationNights);
    const guestCapacity = Number(form.guestCapacity);
    const pricePaise = toPaise(form.priceRupees);
    const originalPricePaise = form.originalPriceRupees
      ? toPaise(form.originalPriceRupees)
      : 0;

    if (!property) {
      setError("Select a property belonging to your application.");
      return;
    }

    if (!form.name.trim()) {
      setError("Enter a package name.");
      return;
    }

    if (
      !Number.isInteger(durationNights) ||
      durationNights < 1 ||
      !Number.isInteger(guestCapacity) ||
      guestCapacity < 1
    ) {
      setError("Duration and guest capacity must be positive whole numbers.");
      return;
    }

    if (
      !Number.isSafeInteger(pricePaise) ||
      pricePaise <= 0 ||
      (originalPricePaise > 0 && originalPricePaise < pricePaise)
    ) {
      setError(
        "Enter a valid package price. The original price, if provided, must be at least the package price."
      );
      return;
    }

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError("The package end date cannot be earlier than its start date.");
      return;
    }

    setSaving(true);

    const payload = {
      applicationId,
      ownerUid: user.uid,
      propertyId: property.id,
      propertyName: property.name,
      name: form.name.trim(),
      packageType: form.packageType,
      description: form.description.trim(),
      durationNights,
      guestCapacity,
      pricePaise,
      originalPricePaise,
      currency: "INR",
      inclusions: form.inclusions,
      startDate: form.startDate,
      endDate: form.endDate,
      isActive: false,
      status: "DRAFT",
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        const existing = packages.find((item) => item.id === editingId);

        if (
          !existing ||
          existing.ownerUid !== user.uid ||
          existing.applicationId !== applicationId
        ) {
          throw new Error("You do not have permission to edit this package.");
        }

        await updateDoc(doc(db, "stay_packages", editingId), payload);
        setSuccess("Package updated and saved as a draft.");
      } else {
        await addDoc(collection(db, "stay_packages"), {
          ...payload,
          createdAt: serverTimestamp(),
          createdBy: user.uid,
        });

        setSuccess(
          "Package created as a draft. It will not be published until the relevant approval and activation requirements are met."
        );
      }

      resetForm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save package."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(item: StayPackage) {
    setError("");
    setSuccess("");

    if (!user?.uid || !applicationId) return;

    if (item.ownerUid !== user.uid || item.applicationId !== applicationId) {
      setError("You do not have permission to update this package.");
      return;
    }

    try {
      await updateDoc(doc(db, "stay_packages", item.id), {
        isActive: false,
        status: "DRAFT",
        updatedAt: serverTimestamp(),
      });

      setSuccess(
        item.isActive
          ? "Package marked as a draft."
          : "Package kept as a draft. Publishing requires the approved server workflow."
      );
    } catch {
      setError("Unable to update package.");
    }
  }

  async function deletePackage(item: StayPackage) {
    if (!window.confirm(`Delete package "${item.name}"?`)) return;
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      const existing = packages.find(
        (record) =>
          record.id === item.id &&
          record.ownerUid === user.uid &&
          record.applicationId === applicationId
      );

      if (!existing) {
        throw new Error("Package not found in your application.");
      }

      await deleteDoc(doc(db, "stay_packages", item.id));
      setSuccess("Package deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete package."
      );
    }
  }

  return (
    <main className="packages-page">
      <style jsx>{`
        .packages-page {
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
        }

        .hero h1 {
          margin: 9px 0;
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 800;
        }

        .hero p {
          max-width: 650px;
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
          font-size: 28px;
        }

        .primary-button,
        .secondary-button,
        .delete-button {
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
          opacity: .6;
        }

        .secondary-button {
          border: 1px solid #dce3ed;
          color: #34445c;
          background: #fff;
        }

        .delete-button {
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

        .notice {
          padding: 14px;
          margin-bottom: 18px;
          border: 1px solid #f9d8b6;
          border-radius: 10px;
          color: #8d4a0b;
          background: #fff4e8;
          font-size: 13px;
        }

        .inline-link {
          color: #b9580b;
          font-weight: 800;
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

        .form-card,
        .list-card {
          padding: 22px;
          margin-bottom: 22px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7,21,45,.035);
        }

        .form-header,
        .list-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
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
        .field select,
        .field textarea {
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

        .field textarea {
          min-height: 90px;
          resize: vertical;
        }

        .field input:focus,
        .field select:focus,
        .field textarea:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244,119,25,.12);
        }

        .inclusions-block {
          margin-top: 22px;
        }

        .label-heading {
          margin-bottom: 12px;
          color: #34445c;
          font-size: 12px;
          font-weight: 800;
        }

        .inclusions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
          gap: 11px;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #465a75;
          font-size: 12px;
          font-weight: 600;
        }

        .checkbox-label input {
          accent-color: #f47719;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid #edf0f5;
        }

        .toolbar {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(180px, 230px) auto;
          align-items: center;
          gap: 12px;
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

        .package-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(275px, 1fr));
          gap: 16px;
        }

        .package-card {
          min-width: 0;
          padding: 19px;
          border: 1px solid #e4eaf2;
          border-radius: 14px;
          background: #fff;
          transition: box-shadow .2s, transform .2s;
        }

        .package-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(7,21,45,.07);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .package-icon {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          border-radius: 12px;
          color: #f47719;
          background: #fff0e5;
          font-size: 21px;
        }

        .badge {
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .active-badge {
          color: #237a43;
          background: #e9f9ee;
        }

        .draft-badge {
          color: #8b5a12;
          background: #fff4d9;
        }

        .package-type {
          margin-top: 15px;
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
        }

        .package-name {
          margin: 5px 0;
          color: #07152d;
          font-size: 17px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .property-name {
          color: #718096;
          font-size: 12px;
        }

        .description {
          min-height: 40px;
          color: #718096;
          font-size: 12px;
          line-height: 1.6;
        }

        .price-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 13px 0;
          border-top: 1px solid #edf0f5;
          border-bottom: 1px solid #edf0f5;
        }

        .price {
          color: #07152d;
          font-size: 22px;
          font-weight: 800;
        }

        .original-price {
          margin-top: 3px;
          color: #8792a3;
          font-size: 12px;
          text-decoration: line-through;
        }

        .duration {
          display: flex;
          flex-direction: column;
          gap: 3px;
          color: #07152d;
          text-align: right;
        }

        .duration strong {
          font-size: 20px;
        }

        .duration small {
          color: #8792a3;
          font-size: 11px;
        }

        .capacity {
          margin-top: 12px;
          color: #718096;
          font-size: 12px;
        }

        .chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 12px;
        }

        .chip {
          padding: 5px 8px;
          border-radius: 20px;
          color: #465a75;
          background: #eef3f9;
          font-size: 10px;
        }

        .validity {
          margin-top: 12px;
          color: #8792a3;
          font-size: 10px;
        }

        .card-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 16px;
        }

        .empty {
          padding: 45px 18px;
          border: 1px dashed #dce3ed;
          border-radius: 14px;
          color: #718096;
          background: #fff;
          text-align: center;
          font-size: 13px;
          line-height: 1.7;
        }

        @media (max-width: 900px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .toolbar {
            grid-template-columns: 1fr 1fr;
          }

          .count {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 650px) {
          .packages-page {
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
        }

        @media (max-width: 430px) {
          .stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <Link href="/stay" className="back-link">
        ← Stay Dashboard
      </Link>

      <section className="hero">
        <div>
          <div className="eyebrow">JUONE · STAY / PACKAGE MANAGEMENT</div>
          <h1>Stay Packages</h1>
          <p>
            Create attractive stay offers with pricing, duration, guest
            capacity, inclusions and validity dates. Manage your packages
            from one place.
          </p>
        </div>
        <div className="hero-icon">♧</div>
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

      {properties.length === 0 && !loading && (
        <div className="notice">
          Create a property before adding a stay package.{" "}
          <Link href="/stay/properties" className="inline-link">
            Manage properties
          </Link>
        </div>
      )}

      <section className="stats">
        <article className="stat-card">
          <span className="stat-icon">♧</span>
          <div className="stat-label">Total packages</div>
          <div className="stat-value">{packages.length}</div>
          <div className="stat-note">All created packages</div>
        </article>

        <article className="stat-card">
          <span className="stat-icon">✓</span>
          <div className="stat-label">Active packages</div>
          <div className="stat-value">{activeCount}</div>
          <div className="stat-note">Currently marked active</div>
        </article>

        <article className="stat-card">
          <span className="stat-icon">◷</span>
          <div className="stat-label">Draft packages</div>
          <div className="stat-value">{draftCount}</div>
          <div className="stat-note">Awaiting approval workflow</div>
        </article>

        <article className="stat-card">
          <span className="stat-icon">⌂</span>
          <div className="stat-label">Properties</div>
          <div className="stat-value">{properties.length}</div>
          <div className="stat-note">Properties available for packages</div>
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
              openNewForm();
            }
          }}
          disabled={properties.length === 0}
        >
          {formOpen && !editingId ? "Close form" : "+ Create package"}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-header">
            <div>
              <h2 className="form-title">
                {editingId ? "Edit package" : "Create a package"}
              </h2>
              <p className="form-subtitle">
                New packages are saved as drafts and require the relevant
                approval workflow before publishing.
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

          <div className="form-grid">
            <div className="field">
              <label htmlFor="package-property">Property *</label>
              <select
                id="package-property"
                required
                value={form.propertyId}
                onChange={(e) =>
                  setForm({ ...form, propertyId: e.target.value })
                }
              >
                <option value="">Select property</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="package-name">Package name *</label>
              <input
                id="package-name"
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Weekend Comfort Package"
                maxLength={120}
              />
            </div>

            <div className="field">
              <label htmlFor="package-type">Package type *</label>
              <select
                id="package-type"
                value={form.packageType}
                onChange={(e) =>
                  setForm({ ...form, packageType: e.target.value })
                }
              >
                {PACKAGE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="package-duration">Duration (nights) *</label>
              <input
                id="package-duration"
                required
                type="number"
                min="1"
                step="1"
                value={form.durationNights}
                onChange={(e) =>
                  setForm({ ...form, durationNights: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="package-capacity">Guest capacity *</label>
              <input
                id="package-capacity"
                required
                type="number"
                min="1"
                step="1"
                value={form.guestCapacity}
                onChange={(e) =>
                  setForm({ ...form, guestCapacity: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="package-price">Package price (₹) *</label>
              <input
                id="package-price"
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.priceRupees}
                onChange={(e) =>
                  setForm({ ...form, priceRupees: e.target.value })
                }
                placeholder="e.g. 4999"
              />
            </div>

            <div className="field">
              <label htmlFor="package-original-price">
                Original price (₹)
              </label>
              <input
                id="package-original-price"
                type="number"
                min="0"
                step="0.01"
                value={form.originalPriceRupees}
                onChange={(e) =>
                  setForm({
                    ...form,
                    originalPriceRupees: e.target.value,
                  })
                }
                placeholder="Optional list price"
              />
            </div>

            <div className="field">
              <label htmlFor="package-start">Offer start date</label>
              <input
                id="package-start"
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="package-end">Offer end date</label>
              <input
                id="package-end"
                type="date"
                min={form.startDate || undefined}
                value={form.endDate}
                onChange={(e) =>
                  setForm({ ...form, endDate: e.target.value })
                }
              />
            </div>

            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="package-description">Description</label>
              <textarea
                id="package-description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe the package and its benefits."
                maxLength={2000}
              />
            </div>
          </div>

          <div className="inclusions-block">
            <div className="label-heading">Package inclusions</div>

            <div className="inclusions-grid">
              {INCLUSION_OPTIONS.map((inclusion) => (
                <label key={inclusion} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.inclusions.includes(inclusion)}
                    onChange={() => toggleInclusion(inclusion)}
                  />
                  {inclusion}
                </label>
              ))}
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
              disabled={saving}
              className="primary-button"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Save package"}
            </button>
          </div>
        </form>
      )}

      <section className="list-card">
        <div className="list-header">
          <div>
            <h2 className="list-title">Your packages</h2>
            <p className="list-subtitle">
              Review package details, pricing, inclusions and draft status.
            </p>
          </div>
        </div>

        <div className="toolbar">
          <input
            className="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages or properties..."
            aria-label="Search packages"
          />

          <select
            className="filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter package type"
          >
            <option value="ALL">All package types</option>
            {PACKAGE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <div className="count">
            {filteredPackages.length} packages
          </div>
        </div>

        {loading ? (
          <div className="empty">Loading packages...</div>
        ) : filteredPackages.length === 0 ? (
          <div className="empty">
            <h3 style={{ margin: "0 0 7px", color: "#07152d" }}>
              No packages found
            </h3>
            <p style={{ margin: 0 }}>
              Create your first stay package or change the filters.
            </p>
          </div>
        ) : (
          <div className="package-grid">
            {filteredPackages.map((item) => (
              <article key={item.id} className="package-card">
                <div className="card-top">
                  <span className="package-icon">♧</span>

                  <span
                    className={`badge ${
                      item.isActive ? "active-badge" : "draft-badge"
                    }`}
                  >
                    {item.isActive ? "ACTIVE" : item.status || "DRAFT"}
                  </span>
                </div>

                <div className="package-type">{item.packageType}</div>

                <h3 className="package-name">{item.name}</h3>

                <div className="property-name">
                  {item.propertyName}
                </div>

                <p className="description">
                  {item.description || "No package description provided."}
                </p>

                <div className="price-row">
                  <div>
                    <div className="price">
                      {formatRupees(item.pricePaise)}
                    </div>

                    {item.originalPricePaise > item.pricePaise && (
                      <div className="original-price">
                        {formatRupees(item.originalPricePaise)}
                      </div>
                    )}
                  </div>

                  <div className="duration">
                    <strong>{item.durationNights}</strong>
                    <small>night(s)</small>
                  </div>
                </div>

                <div className="capacity">
                  Guest capacity: {item.guestCapacity}
                </div>

                {item.inclusions.length > 0 && (
                  <div className="chips">
                    {item.inclusions.slice(0, 4).map((inclusion) => (
                      <span key={inclusion} className="chip">
                        {inclusion}
                      </span>
                    ))}

                    {item.inclusions.length > 4 && (
                      <span className="chip">
                        +{item.inclusions.length - 4}
                      </span>
                    )}
                  </div>
                )}

                {(item.startDate || item.endDate) && (
                  <div className="validity">
                    Validity: {item.startDate || "No start date"} —{" "}
                    {item.endDate || "No end date"}
                  </div>
                )}

                <div className="card-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => editPackage(item)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void toggleActive(item)}
                  >
                    {item.isActive ? "Move to draft" : "Keep as draft"}
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => void deletePackage(item)}
                  >
                    Delete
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
