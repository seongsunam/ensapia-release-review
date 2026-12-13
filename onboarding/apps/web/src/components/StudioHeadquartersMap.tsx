import { useState } from "react";

const rooms = ["웰컴 로비", "공통 대강의장", "서비스 운영 실습실"];

export default function StudioHeadquartersMap() {
  const [perspective, setPerspective] = useState(false);
  const [spot, setSpot] = useState(0);

  return (
    <div className="studio-map-frame" style={{ background: "#e7eee8", overflow: "hidden" }}>
      <div className="studio-arrival-map" role="region" aria-label="서울 오피스 안내도"
        style={{ display: "grid", placeContent: "center", textAlign: "center", padding: "3.2rem 1rem 2rem" }}>
        <strong style={{ marginBottom: "1rem" }}>ENSAPIA 서울 오피스</strong>
        <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", justifyContent: "center", transform: perspective ? "perspective(480px) rotateX(20deg)" : undefined }}>
          {rooms.map((room, index) => (
            <button key={room} className="studio-map-reset" type="button" aria-pressed={spot === index}
              style={{ padding: "1rem", background: spot === index ? "#c4ead8" : undefined }}
              onClick={() => setSpot(index)}>{room}</button>
          ))}
        </div>
        <p aria-live="polite">선택한 위치 · {rooms[spot]}</p>
      </div>
      <div className="studio-map-views" role="group" aria-label="지도 보기 방식">
        <button type="button" className="studio-map-reset" aria-pressed={!perspective} onClick={() => setPerspective(false)}>지도</button>
        <button type="button" className="studio-map-reset" aria-pressed={perspective} onClick={() => setPerspective(true)}>3D</button>
      </div>
    </div>
  );
}
