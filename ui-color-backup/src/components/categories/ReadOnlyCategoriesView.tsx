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
        if (!cancelled) setError("Unable to load categories.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [moduleId, ownerUid]);

  return (
    <div className="categories-page">
      <header className="categories-header">
        <div className="categories-breadcrumb">
          <Link href={moduleHref}>{moduleLabel}</Link>
          <span>/</span>
          <strong>Categories</strong>
        </div>
        <h1>Categories</h1>
        <p>
          Categories are managed by JuERP. You can only use the categories
          listed below when adding {itemNoun}.
        </p>
      </header>

      {error && (
        <div className="categories-alert categories-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      <section className="categories-panel">
        <div className="categories-panel-heading">
          <div>
            <h2>Available categories</h2>
            <p>These categories are set by JuERP administrators.</p>
          </div>
          <Link href={itemsHref} className="categories-link">
            {itemsLinkLabel}
          </Link>
        </div>

        {loading ? (
          <div className="categories-empty">
            <div className="categories-spinner" />
            <p>Loading categories...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="categories-empty">
            <h3>No categories available</h3>
            <p>
              Please contact JuERP support to add categories for the{" "}
              {moduleLabel} module.
            </p>
          </div>
        ) : (
          <div className="categories-table-wrap">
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
                        <strong>{category.name}</strong>
                      </td>
                      <td>{category.displayOrder}</td>
                      <td>
                        <span
                          className={`categories-status ${
                            isActive
                              ? "categories-status-active"
                              : "categories-status-inactive"
                          }`}
                        >
                          <span />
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

      <style jsx>{`
        .categories-page {
          max-width: 1100px;
          margin: 0 auto;
          padding: 28px;
          color: #292524;
        }
        .categories-header {
          margin-bottom: 24px;
        }
        .categories-breadcrumb {
          display: flex;
          gap: 9px;
          margin-bottom: 12px;
          color: #a8a29e;
          font-size: 11px;
        }
        .categories-breadcrumb :global(a) {
          color: inherit;
          text-decoration: none;
        }
        .categories-breadcrumb strong {
          color: #57534e;
        }
        .categories-header h1 {
          margin: 0 0 8px;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }
        .categories-header p {
          margin: 0;
          max-width: 620px;
          color: #a8a29e;
          font-size: 12px;
          line-height: 1.7;
        }
        .categories-alert {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 14px;
          margin-bottom: 16px;
          border: 1px solid;
          border-radius: 10px;
          font-size: 11px;
          line-height: 1.7;
        }
        .categories-alert button {
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
          font-size: 19px;
        }
        .categories-error {
          border-color: #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }
        .categories-panel {
          overflow: hidden;
          border: 1px solid #eee7e0;
          border-radius: 16px;
          background: #fff;
        }
        .categories-panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 21px;
        }
        .categories-panel-heading h2 {
          margin: 0 0 6px;
          font-size: 15px;
          font-weight: 800;
        }
        .categories-panel-heading p {
          margin: 0;
          color: #a8a29e;
          font-size: 11px;
        }
        .categories-panel-heading :global(a.categories-link) {
          color: #ea580c;
          text-decoration: none;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }
        .categories-table-wrap {
          width: 100%;
          overflow-x: auto;
        }
        .categories-table {
          width: 100%;
          min-width: 480px;
          border-collapse: collapse;
          text-align: left;
        }
        .categories-table th {
          padding: 13px 16px;
          border-top: 1px solid #f5f5f4;
          border-bottom: 1px solid #eee7e0;
          background: #fafaf9;
          color: #a8a29e;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .categories-table td {
          padding: 15px 16px;
          border-bottom: 1px solid #f5f5f4;
          color: #57534e;
          font-size: 11px;
          vertical-align: middle;
        }
        .categories-table tbody tr:last-child td {
          border-bottom: 0;
        }
        .categories-table td strong {
          color: #292524;
        }
        .categories-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 9px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }
        .categories-status span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
        .categories-status-active {
          background: #dcfce7;
          color: #166534;
        }
        .categories-status-inactive {
          background: #f5f5f4;
          color: #78716c;
        }
        .categories-empty {
          display: flex;
          min-height: 230px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 25px;
          text-align: center;
        }
        .categories-empty h3 {
          margin: 0 0 7px;
          font-size: 14px;
        }
        .categories-empty p {
          margin: 0;
          color: #a8a29e;
          font-size: 11px;
          line-height: 1.7;
        }
        .categories-spinner {
          width: 25px;
          height: 25px;
          margin-bottom: 14px;
          border: 3px solid #ffedd5;
          border-top-color: #f97316;
          border-radius: 50%;
          animation: categories-spin 0.8s linear infinite;
        }
        @keyframes categories-spin {
          to {
            transform: rotate(360deg);
          }
        }
        @media (max-width: 600px) {
          .categories-page {
            padding: 18px;
          }
          .categories-header h1 {
            font-size: 25px;
          }
          .categories-panel-heading {
            align-items: flex-start;
            flex-direction: column;
            padding: 17px;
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
    </div>
  );
}