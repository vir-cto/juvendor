// "use client";

// import { useEffect, useRef, useState } from "react";

// type Pin = { latitude: number; longitude: number };

// type Props = {
//   latitude: number | null;
//   longitude: number | null;
//   onChange: (pin: Pin) => void;
// };

// declare global {
//   interface Window {
//     google?: typeof google;
//   }
// }

// export default function StoreLocationPicker({ latitude, longitude, onChange }: Props) {
//   const mapRef = useRef<HTMLDivElement>(null);
//   const markerRef = useRef<google.maps.Marker | null>(null);
//   const [query, setQuery] = useState("");
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
//     if (!key || !mapRef.current) {
//       setError("Map key is missing. Set NEXT_PUBLIC_GOOGLE_MAPS_KEY.");
//       return;
//     }
//     const start = () => {
//       const center = { lat: latitude ?? 16.5062, lng: longitude ?? 80.648 };
//       const map = new window.google!.maps.Map(mapRef.current!, { center, zoom: latitude ? 17 : 12 });
//       const marker = new window.google!.maps.Marker({ position: center, map, draggable: true });
//       markerRef.current = marker;
//       marker.addListener("dragend", () => {
//         const pos = marker.getPosition();
//         if (!pos) return;
//         onChange({ latitude: Number(pos.lat().toFixed(6)), longitude: Number(pos.lng().toFixed(6)) });
//       });
//       map.addListener("click", (event: google.maps.MapMouseEvent) => {
//         if (!event.latLng) return;
//         marker.setPosition(event.latLng);
//         onChange({
//           latitude: Number(event.latLng.lat().toFixed(6)),
//           longitude: Number(event.latLng.lng().toFixed(6)),
//         });
//       });
//     };
//     if (window.google?.maps) {
//       start();
//       return;
//     }
//     const script = document.createElement("script");
//     script.src = `https://maps.googleapis.com/maps/api/js?key=${key}`;
//     script.async = true;
//     script.onload = start;
//     document.head.appendChild(script);
//   }, []);

//   function search() {
//     if (!window.google || !query.trim()) return;
//     const geocoder = new window.google.maps.Geocoder();
//     geocoder.geocode({ address: query, componentRestrictions: { country: "IN" } }, (results, status) => {
//       if (status !== "OK" || !results?.[0]?.geometry.location) {
//         setError("No place found. Try the building name and area.");
//         return;
//       }
//       const loc = results[0].geometry.location;
//       markerRef.current?.setPosition(loc);
//       markerRef.current?.getMap()?.setCenter(loc);
//       markerRef.current?.getMap()?.setZoom(17);
//       setError("");
//       onChange({ latitude: Number(loc.lat().toFixed(6)), longitude: Number(loc.lng().toFixed(6)) });
//     });
//   }

//   function useGps() {
//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const pin = {
//           latitude: Number(position.coords.latitude.toFixed(6)),
//           longitude: Number(position.coords.longitude.toFixed(6)),
//         };
//         markerRef.current?.setPosition({ lat: pin.latitude, lng: pin.longitude });
//         markerRef.current?.getMap()?.setCenter({ lat: pin.latitude, lng: pin.longitude });
//         markerRef.current?.getMap()?.setZoom(17);
//         onChange(pin);
//       },
//       () => setError("Allow location, or search the outlet and drop the pin."),
//     );
//   }

//   return (
//     <div>
//       <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
//         <input
//           value={query}
//           onChange={(event) => setQuery(event.target.value)}
//           placeholder="Search hotel, restaurant, or shop"
//           style={{ flex: 1, padding: 10 }}
//         />
//         <button type="button" onClick={search}>Search</button>
//         <button type="button" onClick={useGps}>Use GPS</button>
//       </div>
//       <div ref={mapRef} style={{ height: 280, borderRadius: 12, background: "#eee" }} />
//       <p style={{ fontSize: 12, marginTop: 6 }}>
//         {latitude !== null && longitude !== null
//           ? `Pin: ${latitude}, ${longitude}. Drag it onto the entrance.`
//           : "Search the place, then drop the pin on the entrance."}
//       </p>
//       {error && <p style={{ color: "#b91c1c", fontSize: 12 }}>{error}</p>}
//     </div>
//   );
// }












// "use client";

// import { useEffect, useRef, useState } from "react";

// type Pin = { latitude: number; longitude: number };

// type Props = {
//   latitude: number | null;
//   longitude: number | null;
//   onChange: (pin: Pin) => void;
// };

// type GMaps = {
//   maps: {
//     Map: new (el: HTMLElement, opts: Record<string, unknown>) => MapHandle;
//     Marker: new (opts: Record<string, unknown>) => MarkerHandle;
//     Geocoder: new () => {
//       geocode: (
//         req: Record<string, unknown>,
//         cb: (results: Array<{ geometry: { location: LatLng } }> | null, status: string) => void,
//       ) => void;
//     };
//   };
// };

// type LatLng = { lat: () => number; lng: () => number };
// type MapHandle = {
//   setCenter: (c: { lat: number; lng: number }) => void;
//   setZoom: (z: number) => void;
//   addListener: (name: string, fn: (event: { latLng?: LatLng }) => void) => void;
// };
// type MarkerHandle = {
//   setPosition: (c: { lat: number; lng: number } | LatLng) => void;
//   getPosition: () => LatLng | null | undefined;
//   getMap: () => MapHandle | null | undefined;
//   addListener: (name: string, fn: () => void) => void;
// };

// function mapsApi(): GMaps | undefined {
//   return (window as unknown as { google?: GMaps }).google;
// }

// export default function StoreLocationPicker({ latitude, longitude, onChange }: Props) {
//   const mapRef = useRef<HTMLDivElement>(null);
//   const markerRef = useRef<MarkerHandle | null>(null);
//   const [query, setQuery] = useState("");
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
//     if (!key || !mapRef.current) {
//       setError("Map key is missing. Set NEXT_PUBLIC_GOOGLE_MAPS_KEY.");
//       return;
//     }

//     const start = () => {
//       const google = mapsApi();
//       if (!google || !mapRef.current) return;
//       const center = { lat: latitude ?? 16.5062, lng: longitude ?? 80.648 };
//       const map = new google.maps.Map(mapRef.current, { center, zoom: latitude ? 17 : 12 });
//       const marker = new google.maps.Marker({ position: center, map, draggable: true });
//       markerRef.current = marker;
//       marker.addListener("dragend", () => {
//         const pos = marker.getPosition();
//         if (!pos) return;
//         onChange({ latitude: Number(pos.lat().toFixed(6)), longitude: Number(pos.lng().toFixed(6)) });
//       });
//       map.addListener("click", (event) => {
//         if (!event.latLng) return;
//         marker.setPosition(event.latLng);
//         onChange({
//           latitude: Number(event.latLng.lat().toFixed(6)),
//           longitude: Number(event.latLng.lng().toFixed(6)),
//         });
//       });
//     };

//     if (mapsApi()) {
//       start();
//       return;
//     }

//     const script = document.createElement("script");
//     script.src = `https://maps.googleapis.com/maps/api/js?key=${key}`;
//     script.async = true;
//     script.onload = start;
//     document.head.appendChild(script);
//   }, [latitude, longitude, onChange]);

//   function search() {
//     const google = mapsApi();
//     if (!google || !query.trim()) return;
//     const geocoder = new google.maps.Geocoder();
//     geocoder.geocode(
//       { address: query, componentRestrictions: { country: "IN" } },
//       (results, status) => {
//         const loc = results?.[0]?.geometry.location;
//         if (status !== "OK" || !loc) {
//           setError("No place found. Try the building name and area.");
//           return;
//         }
//         const pin = { latitude: Number(loc.lat().toFixed(6)), longitude: Number(loc.lng().toFixed(6)) };
//         markerRef.current?.setPosition(pin);
//         markerRef.current?.getMap()?.setCenter(pin);
//         markerRef.current?.getMap()?.setZoom(17);
//         setError("");
//         onChange(pin);
//       },
//     );
//   }

//   function useGps() {
//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const pin = {
//           latitude: Number(position.coords.latitude.toFixed(6)),
//           longitude: Number(position.coords.longitude.toFixed(6)),
//         };
//         markerRef.current?.setPosition(pin);
//         markerRef.current?.getMap()?.setCenter(pin);
//         markerRef.current?.getMap()?.setZoom(17);
//         onChange(pin);
//       },
//       () => setError("Allow location, or search the outlet and drop the pin."),
//     );
//   }

//   return (
//     <div>
//       <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
//         <input
//           value={query}
//           onChange={(event) => setQuery(event.target.value)}
//           placeholder="Search hotel, restaurant, or shop"
//           style={{ flex: 1, padding: 10 }}
//         />
//         <button type="button" onClick={search}>Search</button>
//         <button type="button" onClick={useGps}>Use GPS</button>
//       </div>
//       <div ref={mapRef} style={{ height: 280, borderRadius: 12, background: "#eee" }} />
//       <p style={{ fontSize: 12, marginTop: 6 }}>
//         {latitude !== null && longitude !== null
//           ? `Pin: ${latitude}, ${longitude}. Drag it onto the entrance.`
//           : "Search the place, then drop the pin on the entrance."}
//       </p>
//       {error ? <p style={{ color: "#b91c1c", fontSize: 12 }}>{error}</p> : null}
//     </div>
//   );
// }












"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

type Pin = { latitude: number; longitude: number };

type Props = {
  latitude: number | null;
  longitude: number | null;
  onChange: (pin: Pin) => void;
};

type GMaps = {
  maps: {
    Map: new (el: HTMLElement, opts: Record<string, unknown>) => MapHandle;
    Marker: new (opts: Record<string, unknown>) => MarkerHandle;
    Geocoder: new () => {
      geocode: (
        req: Record<string, unknown>,
        cb: (results: Array<{ geometry: { location: LatLng } }> | null, status: string) => void,
      ) => void;
    };
  };
};

type LatLng = { lat: () => number; lng: () => number };
type MapHandle = {
  setCenter: (c: { lat: number; lng: number }) => void;
  setZoom: (z: number) => void;
  addListener: (name: string, fn: (event: { latLng?: LatLng }) => void) => void;
};
type MarkerHandle = {
  setPosition: (c: { lat: number; lng: number } | LatLng) => void;
  getPosition: () => LatLng | null | undefined;
  getMap: () => MapHandle | null | undefined;
  addListener: (name: string, fn: () => void) => void;
};

const SCRIPT_ID = "google-maps-js";

function mapsApi(): GMaps | undefined {
  return (window as unknown as { google?: GMaps }).google;
}

export default function StoreLocationPicker({ latitude, longitude, onChange }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<MarkerHandle | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);

  // Keep the latest callback and the starting pin in refs so the map is
  // created once. Re-creating it on every pin change reset the map and
  // leaked listeners each time the pin moved.
  const onChangeRef = useRef(onChange);
  const initialRef = useRef({ latitude, longitude });

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
    if (!key || !mapRef.current) {
      setError("Map key is missing. Set NEXT_PUBLIC_GOOGLE_MAPS_KEY.");
      return;
    }

    let disposed = false;

    const start = () => {
      const google = mapsApi();
      if (disposed || !google || !mapRef.current || markerRef.current) return;

      const { latitude: lat0, longitude: lng0 } = initialRef.current;
      const center = { lat: lat0 ?? 16.5062, lng: lng0 ?? 80.648 };
      const map = new google.maps.Map(mapRef.current, {
        center,
        zoom: lat0 ? 17 : 12,
      });
      const marker = new google.maps.Marker({ position: center, map, draggable: true });
      markerRef.current = marker;

      marker.addListener("dragend", () => {
        const pos = marker.getPosition();
        if (!pos) return;
        onChangeRef.current({
          latitude: Number(pos.lat().toFixed(6)),
          longitude: Number(pos.lng().toFixed(6)),
        });
      });

      map.addListener("click", (event) => {
        if (!event.latLng) return;
        marker.setPosition(event.latLng);
        onChangeRef.current({
          latitude: Number(event.latLng.lat().toFixed(6)),
          longitude: Number(event.latLng.lng().toFixed(6)),
        });
      });
    };

    if (mapsApi()) {
      start();
    } else {
      // Reuse a script tag that is already loading instead of adding another.
      let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;

      if (!script) {
        script = document.createElement("script");
        script.id = SCRIPT_ID;
        script.src = `https://maps.googleapis.com/maps/api/js?key=${key}`;
        script.async = true;
        document.head.appendChild(script);
      }

      script.addEventListener("load", start);
    }

    return () => {
      disposed = true;
      markerRef.current = null;
    };
  }, []);

  function moveTo(pin: Pin) {
    const point = { lat: pin.latitude, lng: pin.longitude };
    markerRef.current?.setPosition(point);
    markerRef.current?.getMap()?.setCenter(point);
    markerRef.current?.getMap()?.setZoom(17);
    onChangeRef.current(pin);
  }

  function search() {
    const google = mapsApi();
    if (!google || !query.trim()) return;
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode(
      { address: query, componentRestrictions: { country: "IN" } },
      (results, status) => {
        const loc = results?.[0]?.geometry.location;
        if (status !== "OK" || !loc) {
          setError("No place found. Try the building name and area.");
          return;
        }
        setError("");
        moveTo({
          latitude: Number(loc.lat().toFixed(6)),
          longitude: Number(loc.lng().toFixed(6)),
        });
      },
    );
  }

  function useGps() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Location is not supported on this device. Search the outlet instead.");
      return;
    }

    setError("");
    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsLoading(false);
        moveTo({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        });
      },
      () => {
        setGpsLoading(false);
        setError("Allow location, or search the outlet and drop the pin.");
      },
    );
  }

  // The picker sits inside the business form. Without this, pressing Enter
  // in the search box submits the whole form.
  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      search();
    }
  }

  const hasPin = latitude !== null && longitude !== null;

  return (
    <div className="picker">
      <div className="bar">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleSearchKeyDown}
          placeholder="Search hotel, restaurant, or shop"
          aria-label="Search for your outlet"
        />
        <button type="button" className="search" onClick={search}>
          Search
        </button>
        <button type="button" className="gps" onClick={useGps} disabled={gpsLoading}>
          {gpsLoading ? "Locating..." : "Use GPS"}
        </button>
      </div>

      <div ref={mapRef} className="map" />

      <p className={hasPin ? "status set" : "status"}>
        {hasPin
          ? `Pin set: ${latitude}, ${longitude}. Drag it onto the entrance.`
          : "Search the place, then drop the pin on the entrance."}
      </p>

      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}

      <style jsx>{`
        .picker {
          font-family: inherit;
        }

        .bar {
          display: flex;
          gap: 8px;
          margin-bottom: 10px;
        }

        input {
          box-sizing: border-box;
          flex: 1;
          min-width: 0;
          padding: 12px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          outline: none;
          background: #ffffff;
          color: #07152d;
          font: inherit;
          font-size: 16px;
        }

        input::placeholder {
          color: #94a3b8;
        }

        input:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
        }

        button {
          flex: 0 0 auto;
          padding: 0 16px;
          border-radius: 12px;
          font: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .search {
          border: 0;
          background: linear-gradient(135deg, #ff8a00, #f4601a);
          color: #ffffff;
        }

        .gps {
          border: 1px solid #fcd9b8;
          background: #fff1e6;
          color: #d96510;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .map {
          height: 280px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #e8eef8;
        }

        .status {
          margin: 10px 0 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.5;
        }

        .status.set {
          color: #166534;
        }

        .error {
          margin: 8px 0 0;
          padding: 8px 10px;
          border-radius: 8px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 12px;
          line-height: 1.45;
        }

        @media (max-width: 480px) {
          .bar {
            flex-wrap: wrap;
          }

          input {
            flex: 1 1 100%;
          }

          button {
            flex: 1;
            min-height: 44px;
          }

          .map {
            height: 240px;
          }
        }
      `}</style>
    </div>
  );
}