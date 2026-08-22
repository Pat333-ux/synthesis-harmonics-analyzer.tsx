// synthesis-harmonics-analyzer.tsx
import React, { useEffect, useState } from "react";
import { SovereignCore } from "../sovereign-core";

export const SynthesisHarmonicsAnalyzer: React.FC = () => {
  const [harmonics, setHarmonics] = useState<any>({});
  const [vectors, setVectors] = useState<any>({});

  useEffect(() => {
    const interval = setInterval(() => {
      const stability = SovereignCore.stability.vector?.snapshot?.() || {};
      const identity = SovereignCore.identity.vector?.snapshot?.() || {};
      const authority = SovereignCore.authority.vector?.snapshot?.() || {};
      const ethics = SovereignCore.ethics.vector?.snapshot?.() || {};
      const lifecycle = SovereignCore.lifecycle.vector?.snapshot?.() || {};
      const orchestration = SovereignCore.orchestration.vector?.snapshot?.() || {};

      const all = {
        stability,
        identity,
        authority,
        ethics,
        lifecycle,
        orchestration
      };

      setVectors(all);
      setHarmonics(computeHarmonics(all));
    }, 900);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 16,
        height: "100vh",
        background: "#111",
        color: "#eee",
        fontFamily: "monospace",
        padding: 16
      }}
    >
      <Panel title="Vector Harmonic Contributions">
        {Object.entries(harmonics.contributions || {}).map(([name, value]) => (
          <HarmonicTile key={name} name={name} value={value} />
        ))}
      </Panel>

      <Panel title="Harmonic Resonance Map">
        <ResonanceMap resonance={harmonics.resonance || {}} />
      </Panel>

      <Panel title="Interference Zones" full>
        <InterferenceZones zones={harmonics.interference || []} />
      </Panel>
    </div>
  );
};

const Panel: React.FC<{ title: string; children: React.ReactNode; full?: boolean }> = ({
  title,
  children,
  full
}) => (
  <div
    style={{
      border: "1px solid #333",
      background: "#000",
      padding: 12,
      overflow: "auto",
      gridColumn: full ? "span 2" : undefined
    }}
  >
    <h3>{title}</h3>
    {children}
  </div>
);

const HarmonicTile: React.FC<{ name: string; value: number }> = ({
  name,
  value
}) => {
  const color = value < 0.33 ? "#6cf" : value < 0.66 ? "#fc6" : "#f66";

  return (
    <div
      style={{
        padding: 12,
        border: "1px solid #333",
        background: "#1a1a1a",
        marginBottom: 12
      }}
    >
      <div style={{ fontWeight: "bold", marginBottom: 6 }}>{name}</div>
      <div
        style={{
          height: 20,
          width: "100%",
          background: "#222",
          border: "1px solid #444"
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${Math.floor(value * 100)}%`,
            background: color,
            transition: "width 0.3s"
          }}
        />
      </div>
      <div style={{ fontSize: 12, marginTop: 4 }}>
        {(value * 100).toFixed(1)}%
      </div>
    </div>
  );
};

const ResonanceMap: React.FC<{ resonance: any }> = ({ resonance }) => {
  const keys = Object.keys(resonance);

  return (
    <div>
      {keys.length === 0 && (
        <div style={{ color: "#666" }}>No resonance data</div>
      )}

      {keys.map((k) => (
        <div key={k} style={{ marginBottom: 12 }}>
          <div style={{ color: "#6f6", fontWeight: "bold" }}>{k}</div>
          <pre style={preStyle}>{JSON.stringify(resonance[k], null, 2)}</pre>
        </div>
      ))}
    </div>
  );
};

const InterferenceZones: React.FC<{ zones: any[] }> = ({ zones }) => (
  <div>
    {zones.length === 0 && (
      <div style={{ color: "#666" }}>No interference detected</div>
    )}

    {zones.map((zone, i) => (
      <div
        key={i}
        style={{
          marginBottom: 12,
          paddingBottom: 10,
          borderBottom: "1px solid #333"
        }}
      >
        <div style={{ color: "#f66", fontWeight: "bold" }}>
          {zone.vectors.join(" × ")}
        </div>
        <pre style={preStyle}>{JSON.stringify(zone.details, null, 2)}</pre>
      </div>
    ))}
  </div>
);

function computeHarmonics(vectors: any) {
  const names = Object.keys(vectors);
  const contributions: any = {};
  const resonance: any = {};
  const interference: any[] = [];

  // Contribution = magnitude normalized across all vectors
  const mags = names.map((n) => vectors[n].magnitude || 0);
  const total = mags.reduce((a, b) => a + b, 0) || 1;

  names.forEach((n, i) => {
    contributions[n] = mags[i] / total;
  });

  // Resonance = similarity of direction + component alignment
  names.forEach((a) => {
    resonance[a] = {};
    names.forEach((b) => {
      if (a === b) return;

      const va = vectors[a];
      const vb = vectors[b];

      const dirMatch = va.direction === vb.direction ? 1 : 0;
      const compMatch = componentSimilarity(va.components, vb.components);

      resonance[a][b] = {
        direction: dirMatch,
        components: compMatch,
        harmonic: (dirMatch + compMatch) / 2
      };

      // Interference detection
      if (compMatch < 0.25) {
        interference.push({
          vectors: [a, b],
          details: resonance[a][b]
        });
      }
    });
  });

  return {
    contributions,
    resonance,
    interference
  };
}

function componentSimilarity(a: any = {}, b: any = {}) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let score = 0;

  keys.forEach((k) => {
    const av = a[k] || 0;
    const bv = b[k] || 0;
    score += 1 - Math.abs(av - bv);
  });

  return score / keys.size;
}

const preStyle: React.CSSProperties = {
  fontSize: 11,
  color: "#ccc",
  whiteSpace: "pre-wrap"
};
