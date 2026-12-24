"use client";

import { useEffect, useRef, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";

type Options<T> = {
  collectionName: string;
  ownerUid?: string | null;
  applicationId?: string | null;
  map: (snapshot: QueryDocumentSnapshot<DocumentData>) => T;
  enabled?: boolean;
};

function friendlyError(code: string) {
  switch (code) {
    case "permission-denied":
      return "You do not have access to this data.";
    case "failed-precondition":
      return "This view needs a database index. Please contact support.";
    case "unavailable":
      return "Connection lost. Reconnecting...";
    default:
      return "Unable to load data. Please try again.";
  }
}

export function useVendorCollection<T>({
  collectionName,
  ownerUid,
  applicationId,
  map,
  enabled = true,
}: Options<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fromCache, setFromCache] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);

  const mapRef = useRef(map);
  useEffect(() => {
    mapRef.current = map;
  });

  useEffect(() => {
    if (!enabled || !ownerUid || !applicationId) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    return onSnapshot(
      query(
        collection(db, collectionName),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", ownerUid)
      ),
      { includeMetadataChanges: true },
      (snapshot) => {
        setItems(snapshot.docs.map((item) => mapRef.current(item)));
        setFromCache(snapshot.metadata.fromCache);
        setHasPendingWrites(snapshot.metadata.hasPendingWrites);
        setError("");
        setLoading(false);
      },
      (caught) => {
        console.error(`Listener failed for ${collectionName}:`, caught);
        setError(friendlyError(caught.code));
        setLoading(false);
      }
    );
  }, [collectionName, ownerUid, applicationId, enabled]);

  return { items, loading, error, fromCache, hasPendingWrites };
}