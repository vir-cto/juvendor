
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { VendorModuleId } from "@/lib/constants/modules";
import { CategoryService } from "@/lib/services/CategoryService";
import type { Category } from "@/types/category";

type Props = {
  moduleId: VendorModuleId;
  moduleLabel: string;
  moduleHref: string;
  itemsHref: string;
  itemsLinkLabel: string;
  itemNoun: string;
  ownerUid?: string;
};

export default function ReadOnlyCategoriesView({
  moduleId,
  moduleLabel,
  moduleHref,
  itemsHref,
  itemsLinkLabel,
  itemNoun,
  ownerUid,
}: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ownerUid) return;

    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const data = await CategoryService.getMainCategories(moduleId);

        if (!cancelled) setCategories(data);
      } catch (caughtError) {
        console.error("Unable to load categories:", caughtError);

        if (!cancelled) {
          setError("Unable to load categories.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [moduleId, ownerUid]);

  const activeCount = categories.filter(
    (category) => category.status === "ACTIVE"
  ).length;

  const inactiveCount = categories.length - activeCount;

  return (
    <main className="categories-page">
      <style jsx>{`
        .categories-page {
          min-height: 100%;
          padding: 28px;
          color: #07152d;
          background: #f5f7fb;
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
          max-width: 650px;
          margin: 0;
          color: #d5deeb;
          font-size: 14px;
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

        .alert {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 14px;
          margin-bottom: 16px;
          border: 1px solid #f0c3c3;
          border-radius: 9px;
          color: #992525;
          background: #fff0f0;
          font-size: 13px;
          line-height: 1.6;
        }

        .alert button {
          border: 0;
          color: inherit;
          background: transparent;
          font-size: 20px;
          cursor: pointer;
        }

        .panel {
          overflow: hidden;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 21px;
        }

        .panel-heading h2 {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .panel-heading p {
          margin: 0;
          color: #7b8798;
          font-size: 12px;
          line-height: 1.6;
        }

        .items-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 40px;
          padding: 10px 15px;
          border-radius: 9px;
          color: #fff;
          background: #f47719;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
          white-space: nowrap;
        }

        .items-link:hover {
          background: #df650d;
        }

        .table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .categories-table {
          width: 100%;
          min-width: 500px;
          border-collapse: collapse;
          text-align: left;
        }

        .categories-table th {
          padding: 14px 20px;
          border-top: 1px solid #edf0f5;
          border-bottom: 1px solid #e4eaf2;
          color: #718096;
          background: #f8fafd;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .categories-table td {
          padding: 16px 20px;
          border-bottom: 1px solid #edf0f5;
          color: #34445c;
          font-size: 13px;
          vertical-align: middle;
        }

        .categories-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .categories-table tbody tr:hover {
          background: #fbfcfe;
        }

        .category-name {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #07152d;
          font-weight: 750;
        }

        .category-icon {
          display: grid;
          place-items: center;
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          border-radius: 11px;
          color: #f47719;
          background: #fff0e5;
          font-size: 16px;
        }

        .status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: currentColor;
        }

        .status-active {
          color: #237a43;
          background: #e9f9ee;
        }

        .status-inactive {
          color: #68778d;
          background: #edf0f5;
        }

        .empty {
          display: flex;
          min-height: 240px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 25px;
          text-align: center;
        }

        .empty-icon {
          display: grid;
          place-items: center;
          width: 52px;
          height: 52px;
          margin-bottom: 14px;
          border-radius: 14px;
          color: #f47719;
          background: #fff0e5;
          font-size: 22px;
        }

        .empty h3 {
          margin: 0 0 7px;
          color: #07152d;
          font-size: 15px;
          font-weight: 800;
        }

        .empty p {
          max-width: 430px;
          margin: 0;
          color: #718096;
          font-size: 12px;
          line-height: 1.7;
        }

        .spinner {
          width: 27px;
          height: 27px;
          margin-bottom: 14px;
          border: 3px solid #ffeadb;
          border-top-color: #f47719;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .read-only-note {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 14px 16px;
          margin-top: 17px;
          border: 1px solid #dce7f5;
          border-radius: 11px;
          color: #34445c;
          background: #f2f7ff;
          font-size: 12px;
          line-height: 1.6;
        }

        .note-icon {
          color: #2459b5;
          font-size: 16px;
          font-weight: 800;
        }

        @media (max-width: 850px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .categories-page {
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

          .panel-heading {
            align-items: flex-start;
            flex-direction: column;
            padding: 17px;
          }

          .items-link {
            width: 100%;
          }

          .categories-table th,
          .categories-table td {
            padding: 13px 14px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
          }
        }
      `}</style>

      <Link href={moduleHref} className="back-link">
        ← {moduleLabel} Dashboard
      </Link>

      <section className="hero">
        <div>
          <div className="hero-label">JUONE · {moduleLabel.toUpperCase()}</div>
          <h1>Manage categories</h1>
          <p>
            Browse the categories available for your {itemNoun}. These
            categories are maintained by JuERP administrators.
          </p>
        </div>
        <div className="hero-icon">▦</div>
      </section>

      <section className="stats">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total categories</span>
            <span className="stat-icon">▦</span>
          </div>
          <div className="stat-value">{loading ? "—" : categories.length}</div>
          <div className="stat-note">Categories available in this module</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Active categories</span>
            <span className="stat-icon">✓</span>
          </div>
          <div className="stat-value">{loading ? "—" : activeCount}</div>
          <div className="stat-note">Available for your {itemNoun}</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Inactive categories</span>
            <span className="stat-icon">◷</span>
          </div>
          <div className="stat-value">{loading ? "—" : inactiveCount}</div>
          <div className="stat-note">Not currently available</div>
        </article>
      </section>

      {error && (
        <div className="alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            ×
          </button>
        </div>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Available categories</h2>
            <p>
              These categories are set by JuERP administrators. You can use
              active categories when adding {itemNoun}.
            </p>
          </div>

          <Link href={itemsHref} className="items-link">
            {itemsLinkLabel} →
          </Link>
        </div>

        {loading ? (
          <div className="empty">
            <div className="spinner" />
            <p>Loading categories...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">▦</div>
            <h3>No categories available</h3>
            <p>
              Please contact JuERP support to add categories for the{" "}
              {moduleLabel} module.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="categories-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Display order</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => {
                  const isActive = category.status === "ACTIVE";

                  return (
                    <tr key={category.categoryId}>
                      <td>
                        <div className="category-name">
                          <span className="category-icon">▦</span>
                          {category.name}
                        </div>
                      </td>

                      <td>{category.displayOrder}</td>

                      <td>
                        <span
                          className={`status ${
                            isActive ? "status-active" : "status-inactive"
                          }`}
                        >
                          <span className="status-dot" />
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="read-only-note">
        <span className="note-icon">ⓘ</span>
        <span>
          <strong>Read-only category list:</strong> Categories are controlled
          by JuERP administrators. Contact JuERP support if you need a new
          category or a change to an existing one.
        </span>
      </div>
    </main>
  );
}
