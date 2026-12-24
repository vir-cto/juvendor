
"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type Ticket = {
  id: string;
  applicationId: string;
  ownerUid: string;
  ticketNumber: string;
  subject: string;
  category: string;
  description: string;
  priority: string;
  status: string;
  createdAt: unknown;
  updatedAt: unknown;
  assignedSupportName: string;
  resolution: string;
};

type TicketMessage = {
  id: string;
  message: string;
  senderUid: string;
  senderRole: string;
  senderName: string;
  createdAt: unknown;
  attachments: string[];
};

function timeOf(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof value.toMillis === "function"
  ) {
    return value.toMillis();
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function dateTime(value: unknown): string {
  const timestamp = timeOf(value);

  if (!timestamp) return "Just now";

  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pretty(value: string): string {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function statusStyle(status: string): React.CSSProperties {
  switch (status) {
    case "RESOLVED":
    case "CLOSED":
      return { background: "#E9F9EE", color: "#237A43" };
    case "IN_PROGRESS":
      return { background: "#EAF2FF", color: "#2459A9" };
    case "WAITING_FOR_VENDOR":
      return { background: "#FFF1E4", color: "#A9510C" };
    default:
      return { background: "#F1F1F1", color: "#5F5F5F" };
  }
}

export default function SupportTicketDetailsPage() {
  const params = useParams<{ ticketId: string }>();
  const ticketId = Array.isArray(params.ticketId)
    ? params.ticketId[0]
    : params.ticketId;

  const { user, applicationId } = useVendorDashboard();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loadingTicket, setLoadingTicket] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId || !ticketId) {
      setLoadingTicket(false);
      return;
    }

    setLoadingTicket(true);
    setError("");

    return onSnapshot(
      doc(db, "support_tickets", ticketId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setTicket(null);
          setError("This support ticket could not be found.");
          setLoadingTicket(false);
          return;
        }

        const data = snapshot.data();

        if (
          data.ownerUid !== user.uid ||
          data.applicationId !== applicationId
        ) {
          setTicket(null);
          setError("You do not have access to this support ticket.");
          setLoadingTicket(false);
          return;
        }

        setTicket({
          id: snapshot.id,
          applicationId: String(data.applicationId ?? ""),
          ownerUid: String(data.ownerUid ?? ""),
          ticketNumber: String(
            data.ticketNumber ?? snapshot.id.slice(0, 8).toUpperCase()
          ),
          subject: String(data.subject ?? "Support request"),
          category: String(data.category ?? "OTHER").toUpperCase(),
          description: String(data.description ?? ""),
          priority: String(data.priority ?? "MEDIUM").toUpperCase(),
          status: String(data.status ?? "OPEN").toUpperCase(),
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? data.createdAt ?? null,
          assignedSupportName: String(data.assignedSupportName ?? ""),
          resolution: String(data.resolution ?? ""),
        });

        setLoadingTicket(false);
        setError("");
      },
      () => {
        setTicket(null);
        setError(
          "Unable to load this ticket. Check your ticket access and Firestore rules."
        );
        setLoadingTicket(false);
      }
    );
  }, [user?.uid, applicationId, ticketId]);

  useEffect(() => {
    if (!user?.uid || !applicationId || !ticketId) {
      setLoadingMessages(false);
      return;
    }

    setLoadingMessages(true);

    const messagesQuery = query(
      collection(db, "support_tickets", ticketId, "messages"),
      orderBy("createdAt", "asc")
    );

    return onSnapshot(
      messagesQuery,
      (snapshot) => {
        const rows: TicketMessage[] = snapshot.docs.map((document) => {
          const data = document.data();

          return {
            id: document.id,
            message: String(data.message ?? ""),
            senderUid: String(data.senderUid ?? ""),
            senderRole: String(data.senderRole ?? "VENDOR").toUpperCase(),
            senderName: String(data.senderName ?? ""),
            createdAt: data.createdAt ?? null,
            attachments: Array.isArray(data.attachments)
              ? data.attachments.filter(
                  (item): item is string => typeof item === "string"
                )
              : [],
          };
        });

        rows.sort(
          (a, b) => timeOf(a.createdAt) - timeOf(b.createdAt)
        );

        setMessages(rows);
        setLoadingMessages(false);
      },
      () => {
        setError(
          "Unable to load the conversation. Check support ticket message permissions."
        );
        setLoadingMessages(false);
      }
    );
  }, [user?.uid, applicationId, ticketId]);

  const canReply = useMemo(() => {
    return (
      Boolean(ticket) &&
      !["RESOLVED", "CLOSED"].includes(ticket?.status ?? "")
    );
  }, [ticket]);

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user?.uid || !applicationId || !ticket || !ticketId) {
      setError("Your session or support ticket is unavailable.");
      return;
    }

    const cleanMessage = message.trim();

    if (cleanMessage.length < 2 || cleanMessage.length > 5000) {
      setError("Your reply must contain between 2 and 5,000 characters.");
      return;
    }

    if (!canReply) {
      setError(
        "This ticket is resolved or closed. Contact support if you need it reopened."
      );
      return;
    }

    setSending(true);
    setError("");
    setSuccess("");

    try {
      // The backend should authenticate the vendor, verify ticket ownership,
      // reject replies to closed tickets, and create an audit event.
      const token = await user.getIdToken();

      const response = await fetch("/api/vendors/support/reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          applicationId,
          ticketId,
          message: cleanMessage,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error || "Your reply could not be sent."
        );
      }

      setMessage("");
      setSuccess("Your reply was sent successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while sending your reply."
      );
    } finally {
      setSending(false);
    }
  }

  if (loadingTicket) {
    return (
      <main style={styles.page}>
        <div style={styles.loadingCard}>Loading support ticket...</div>
      </main>
    );
  }

  if (!ticket) {
    return (
      <main style={styles.page}>
        <Link href="/support" style={styles.backLink}>
          ← All support tickets
        </Link>
        <div style={styles.errorPanel}>
          <h1 style={styles.title}>Ticket unavailable</h1>
          <p>{error || "This ticket does not exist or is not accessible."}</p>
          <Link href="/support" style={styles.primaryLink}>
            Return to support
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/support" style={styles.backLink}>
            ← All support tickets
          </Link>
          <div style={styles.eyebrow}>JUONE VENDOR CARE</div>
          <h1 style={styles.title}>{ticket.subject}</h1>
          <p style={styles.subtitle}>
            Ticket #{ticket.ticketNumber} · Created{" "}
            {dateTime(ticket.createdAt)}
          </p>
        </div>

        <span
          style={{
            ...styles.statusBadge,
            ...statusStyle(ticket.status),
          }}
        >
          {pretty(ticket.status)}
        </span>
      </header>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      <section style={styles.summaryGrid}>
        <SummaryCard
          label="Ticket category"
          value={pretty(ticket.category)}
        />
        <SummaryCard
          label="Priority"
          value={pretty(ticket.priority)}
        />
        <SummaryCard
          label="Last updated"
          value={dateTime(ticket.updatedAt)}
        />
        <SummaryCard
          label="Assigned support"
          value={ticket.assignedSupportName || "Support team"}
        />
      </section>

      <section style={styles.conversationCard}>
        <div style={styles.conversationHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Conversation</h2>
            <p style={styles.cardSubtitle}>
              Ticket details and messages exchanged with JuERP support.
            </p>
          </div>
        </div>

        <div style={styles.originalMessage}>
          <div style={styles.messageHeader}>
            <div style={styles.avatar}>Y</div>
            <div>
              <strong style={styles.senderName}>Your original request</strong>
              <div style={styles.messageDate}>
                {dateTime(ticket.createdAt)}
              </div>
            </div>
          </div>
          <p style={styles.messageBody}>{ticket.description}</p>
        </div>

        {loadingMessages ? (
          <div style={styles.emptyMessages}>Loading conversation...</div>
        ) : messages.length === 0 ? (
          <div style={styles.emptyMessages}>
            <div style={styles.emptyIcon}>↔</div>
            <strong>No replies yet</strong>
            <p>The support team&apos;s replies will appear here.</p>
          </div>
        ) : (
          <div style={styles.messageList}>
            {messages.map((item) => {
              const isVendor =
                item.senderUid === user?.uid ||
                item.senderRole === "VENDOR";

              return (
                <article
                  key={item.id}
                  style={{
                    ...styles.messageBubble,
                    ...(isVendor
                      ? styles.vendorMessage
                      : styles.supportMessage),
                  }}
                >
                  <div style={styles.messageHeader}>
                    <div
                      style={{
                        ...styles.avatar,
                        ...(isVendor ? styles.vendorAvatar : styles.supportAvatar),
                      }}
                    >
                      {isVendor ? "Y" : "J"}
                    </div>
                    <div>
                      <strong style={styles.senderName}>
                        {isVendor
                          ? "You"
                          : item.senderName || "JuERP Support"}
                      </strong>
                      <div style={styles.messageDate}>
                        {dateTime(item.createdAt)}
                      </div>
                    </div>
                  </div>

                  <p style={styles.messageBody}>{item.message}</p>

                  {item.attachments.length > 0 && (
                    <div style={styles.attachmentNotice}>
                      {item.attachments.length} attachment(s) associated with
                      this message.
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {ticket.resolution && (
          <div style={styles.resolutionBox}>
            <strong>Resolution summary</strong>
            <p>{ticket.resolution}</p>
          </div>
        )}

        {canReply ? (
          <form onSubmit={sendReply} style={styles.replyForm}>
            <label htmlFor="support-reply" style={styles.label}>
              Write a reply
            </label>
            <textarea
              id="support-reply"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              minLength={2}
              maxLength={5000}
              rows={5}
              placeholder="Describe any additional details or answer the support team's questions..."
              style={styles.textarea}
            />

            <div style={styles.replyFooter}>
              <span style={styles.characterCount}>
                {message.length}/5000 characters
              </span>
              <button
                type="submit"
                disabled={sending || message.trim().length < 2}
                style={styles.primaryButton}
              >
                {sending ? "Sending reply..." : "Send reply"}
              </button>
            </div>
          </form>
        ) : (
          <div style={styles.closedNotice}>
            <strong>This ticket is {pretty(ticket.status).toLowerCase()}.</strong>
            <p>
              Replies are disabled for this ticket. If the issue persists,
              create a new ticket or contact JuERP support.
            </p>
            <Link href="/support" style={styles.primaryLink}>
              Create another ticket
            </Link>
          </div>
        )}
      </section>

      <p style={styles.footerNote}>
        Keep messages professional and avoid sharing passwords, OTPs, full
        bank account numbers, or payment-provider secrets.
      </p>
    </main>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <article style={styles.summaryCard}>
      <div style={styles.summaryLabel}>{label}</div>
      <div style={styles.summaryValue}>{value}</div>
    </article>
  );
}


const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100%",
    padding: 28,
    color: "#07152D",
    background: "#F5F7FB",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 18,
    marginBottom: 22,
    padding: 24,
    borderRadius: 16,
    background: "#07152D",
    color: "#FFFFFF",
  },
  backLink: {
    display: "inline-block",
    marginBottom: 13,
    color: "#F47719",
    fontSize: 12,
    fontWeight: 800,
    textDecoration: "none",
  },
  eyebrow: {
    color: "#F47719",
    fontSize: 11,
    fontWeight: 850,
    letterSpacing: 1.4,
  },
  title: {
    margin: "9px 0",
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: 850,
    lineHeight: 1.3,
    overflowWrap: "anywhere",
  },
  subtitle: {
    margin: 0,
    color: "#CBD5E1",
    fontSize: 12,
    lineHeight: 1.7,
  },
  statusBadge: {
    display: "inline-block",
    padding: "8px 12px",
    borderRadius: 30,
    fontSize: 11,
    fontWeight: 850,
    whiteSpace: "nowrap",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 14,
    marginBottom: 22,
  },
  summaryCard: {
    minWidth: 0,
    padding: 19,
    border: "1px solid #E4EAF2",
    borderRadius: 13,
    background: "#FFFFFF",
    boxShadow: "0 3px 12px rgba(7,21,45,.035)",
  },
  summaryLabel: {
    marginBottom: 9,
    color: "#8792A3",
    fontSize: 11,
    fontWeight: 700,
  },
  summaryValue: {
    color: "#07152D",
    fontSize: 14,
    fontWeight: 850,
    overflowWrap: "anywhere",
  },
  conversationCard: {
    width: "100%",
    maxWidth: 1050,
    overflow: "hidden",
    border: "1px solid #E4EAF2",
    borderRadius: 15,
    background: "#FFFFFF",
    boxShadow: "0 4px 16px rgba(7,21,45,.04)",
  },
  conversationHeader: {
    padding: 21,
    borderBottom: "1px solid #EDF0F5",
    background: "#FFFFFF",
  },
  sectionTitle: {
    margin: 0,
    color: "#07152D",
    fontSize: 17,
    fontWeight: 850,
  },
  cardSubtitle: {
    margin: "7px 0 0",
    color: "#8792A3",
    fontSize: 12,
    lineHeight: 1.7,
  },
  originalMessage: {
    margin: 20,
    padding: 18,
    border: "1px solid #F5D8BF",
    borderRadius: 12,
    background: "#FFF7EF",
  },
  messageList: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    padding: "0 20px 20px",
  },
  messageBubble: {
    minWidth: 0,
    padding: 18,
    border: "1px solid #E4EAF2",
    borderRadius: 12,
  },
  vendorMessage: {
    background: "#FFF7EF",
    borderColor: "#F5D8BF",
    marginLeft: "auto",
    width: "88%",
  },
  supportMessage: {
    background: "#F8FAFD",
    borderColor: "#E4EAF2",
    marginRight: "auto",
    width: "88%",
  },
  messageHeader: {
    display: "flex",
    alignItems: "center",
    gap: 11,
  },
  avatar: {
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: 36,
    height: 36,
    borderRadius: 11,
    background: "#F47719",
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: 850,
  },
  vendorAvatar: {
    background: "#F47719",
  },
  supportAvatar: {
    background: "#173F70",
  },
  senderName: {
    color: "#07152D",
    fontSize: 12,
    fontWeight: 850,
  },
  messageDate: {
    marginTop: 4,
    color: "#8792A3",
    fontSize: 10,
  },
  messageBody: {
    margin: "13px 0 0",
    color: "#34445C",
    fontSize: 13,
    lineHeight: 1.8,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
  attachmentNotice: {
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
    color: "#315C8A",
    background: "#EAF2FF",
    fontSize: 11,
  },
  emptyMessages: {
    padding: 38,
    color: "#718096",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 1.7,
  },
  emptyIcon: {
    display: "grid",
    placeItems: "center",
    width: 44,
    height: 44,
    margin: "0 auto 12px",
    borderRadius: 13,
    color: "#F47719",
    background: "#FFF0E2",
    fontSize: 21,
  },
  replyForm: {
    padding: 21,
    borderTop: "1px solid #EDF0F5",
    background: "#FBFCFE",
  },
  label: {
    display: "block",
    marginBottom: 9,
    color: "#34445C",
    fontSize: 12,
    fontWeight: 800,
  },
  textarea: {
    boxSizing: "border-box",
    display: "block",
    width: "100%",
    minHeight: 125,
    padding: 14,
    border: "1px solid #DCE3ED",
    borderRadius: 10,
    outlineColor: "#F47719",
    resize: "vertical",
    color: "#07152D",
    background: "#FFFFFF",
    fontSize: 13,
    lineHeight: 1.7,
  },
  replyFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 13,
  },
  characterCount: {
    color: "#8792A3",
    fontSize: 11,
  },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
    padding: "11px 18px",
    border: 0,
    borderRadius: 9,
    color: "#FFFFFF",
    background: "#F47719",
    fontSize: 12,
    fontWeight: 850,
    cursor: "pointer",
  },
  primaryLink: {
    display: "inline-block",
    marginTop: 10,
    padding: "11px 16px",
    borderRadius: 9,
    color: "#FFFFFF",
    background: "#F47719",
    fontSize: 12,
    fontWeight: 850,
    textDecoration: "none",
  },
  resolutionBox: {
    margin: "0 20px 20px",
    padding: 17,
    border: "1px solid #BFE5CD",
    borderRadius: 11,
    color: "#237A43",
    background: "#EDFBF2",
    fontSize: 12,
    lineHeight: 1.8,
  },
  closedNotice: {
    margin: 20,
    padding: 18,
    border: "1px solid #F9D8B6",
    borderRadius: 11,
    color: "#8D4A0B",
    background: "#FFF4E8",
    fontSize: 12,
    lineHeight: 1.8,
  },
  loadingCard: {
    padding: 35,
    border: "1px solid #E4EAF2",
    borderRadius: 13,
    color: "#718096",
    background: "#FFFFFF",
    fontSize: 13,
  },
  errorPanel: {
    maxWidth: 550,
    marginTop: 20,
    padding: 25,
    border: "1px solid #E4EAF2",
    borderRadius: 14,
    background: "#FFFFFF",
  },
  error: {
    padding: 13,
    margin: "15px 0",
    border: "1px solid #F0C3C3",
    borderRadius: 9,
    color: "#B42318",
    background: "#FFF0F0",
    fontSize: 12,
  },
  success: {
    padding: 13,
    margin: "15px 0",
    border: "1px solid #BFE5CD",
    borderRadius: 9,
    color: "#237A43",
    background: "#EDFBF2",
    fontSize: 12,
  },
  footerNote: {
    maxWidth: 850,
    marginTop: 18,
    color: "#8792A3",
    fontSize: 11,
    lineHeight: 1.8,
  },
};
