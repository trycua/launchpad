import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Urbanist";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const { fontFamily } = loadFont();
const { fontFamily: monoFamily } = loadMono();

/* ------------------------------------------------------------------ */
/*  Style Tokens                                                       */
/* ------------------------------------------------------------------ */

const DASH_BG = "#0b0d10";
const ROW_BG = "#1a1d23";

const badge = (
  r: number,
  g: number,
  b: number,
  opts?: { alphaRing?: number; alphaText?: number; alphaBg?: number },
) => {
  const aR = opts?.alphaRing ?? 0.44;
  const aT = opts?.alphaText ?? 0.88;
  const aB = opts?.alphaBg ?? 0.14;
  return {
    border: `1px solid rgba(${r}, ${g}, ${b}, ${aR})`,
    color: `rgba(${r}, ${g}, ${b}, ${aT})`,
    background: `rgba(${r}, ${g}, ${b}, ${aB})`,
    borderRadius: 999,
    padding: "2px 10px",
    fontSize: 11,
    fontWeight: 600 as const,
    textTransform: "uppercase" as const,
    letterSpacing: "0.08em",
    fontFamily: monoFamily,
    display: "inline-block",
  };
};

const BADGE_RUNNING = badge(82, 211, 127);
const BADGE_STOPPED = badge(196, 200, 210, {
  alphaRing: 0.44,
  alphaText: 0.64,
  alphaBg: 0.14,
});
const BADGE_PROVISIONING = badge(121, 199, 255, {
  alphaRing: 0.44,
  alphaText: 0.8,
  alphaBg: 0.14,
});

const BTN_PRIMARY: React.CSSProperties = {
  borderRadius: 999,
  background: "#61bcff",
  color: "white",
  padding: "8px 20px",
  fontSize: 14,
  fontWeight: 600,
  fontFamily,
  border: "none",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

const BTN_GREEN: React.CSSProperties = {
  ...BTN_PRIMARY,
  background: "#4fd37e",
};

const MODAL: React.CSSProperties = {
  background: "#12161b",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  borderRadius: 16,
  padding: 32,
  maxWidth: 560,
  width: "100%",
};

const CARD_OPTION: React.CSSProperties = {
  background: ROW_BG,
  border: "1px solid rgba(255, 255, 255, 0.06)",
  borderRadius: 8,
  padding: "16px 20px",
  cursor: "pointer",
  fontFamily,
};

const CARD_OPTION_SELECTED: React.CSSProperties = {
  ...CARD_OPTION,
  border: "1px solid rgba(97, 188, 255, 0.5)",
  background: "rgba(97, 188, 255, 0.08)",
};

const TABLE_HEADER: React.CSSProperties = {
  fontFamily: monoFamily,
  fontSize: 11,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: "rgba(196, 200, 210, 0.64)",
  padding: "10px 16px",
  textAlign: "left",
};

const TABLE_CELL: React.CSSProperties = {
  fontFamily,
  fontSize: 14,
  color: "#f8f9fa",
  padding: "14px 16px",
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Fade in over `dur` frames starting at `start`. */
const fadeIn = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

/** Slide-up entrance: returns { opacity, translateY }. */
const slideUp = (
  frame: number,
  start: number,
  dur: number,
  distance = 30,
) => ({
  opacity: fadeIn(frame, start, dur),
  translateY: interpolate(frame, [start, start + dur], [distance, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  }),
});

/** Cross-fade helper: fade out `durOut` then fade in `durIn`. */
const crossFade = (
  frame: number,
  switchAt: number,
  durOut: number,
  durIn: number,
) => ({
  outOpacity: interpolate(
    frame,
    [switchAt - durOut, switchAt],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  ),
  inOpacity: interpolate(
    frame,
    [switchAt, switchAt + durIn],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  ),
});

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

const MetricCard: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div
    style={{
      background: ROW_BG,
      border: "1px solid rgba(255, 255, 255, 0.06)",
      borderRadius: 8,
      padding: "14px 20px",
      flex: 1,
    }}
  >
    <div
      style={{
        fontFamily: monoFamily,
        fontSize: 11,
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        color: "rgba(196, 200, 210, 0.64)",
        marginBottom: 4,
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontFamily,
        fontSize: 22,
        fontWeight: 700,
        color: "#f8f9fa",
      }}
    >
      {value}
    </div>
  </div>
);

const StepIndicator: React.FC<{ current: number; total: number }> = ({
  current,
  total,
}) => (
  <div
    style={{
      display: "flex",
      gap: 6,
      alignItems: "center",
      fontFamily: monoFamily,
      fontSize: 12,
      color: "rgba(164, 173, 187, 0.82)",
    }}
  >
    {Array.from({ length: total }, (_, i) => (
      <div
        key={i}
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background:
            i + 1 <= current
              ? "#61bcff"
              : "rgba(255, 255, 255, 0.12)",
        }}
      />
    ))}
    <span style={{ marginLeft: 6 }}>
      {current} of {total}
    </span>
  </div>
);

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export const ProvisioningDemo: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---- global entrance fade ---- */
  const dashboardOpacity = fadeIn(frame, 0, 10);

  /* ---- button press effect (frames 40-55) ---- */
  const isButtonPressed = frame >= 40 && frame < 43;
  const newBtnStyle: React.CSSProperties = {
    ...BTN_PRIMARY,
    background: isButtonPressed ? "#4da3e0" : "#61bcff",
    transform: isButtonPressed ? "scale(0.96)" : "scale(1)",
  };

  /* ---- modal overlay (frames 40+) ---- */
  const showModal = frame >= 40;
  const backdropOpacity = interpolate(frame, [40, 50], [0, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  /* ---- modal slide-up entrance (frames 55-65) ---- */
  const modalEntrance = slideUp(frame, 50, 10);

  /* ---- determine current wizard step ---- */
  const wizardStep =
    frame < 100 ? 1 : frame < 140 ? 2 : frame < 175 ? 3 : 0;

  /* ---- Phase 3: OS selection (55-100) ---- */
  const linuxSelected = frame >= 75;
  const step1NextHighlight = frame >= 90 && frame < 100;

  /* ---- Phase 4: Configuration (100-140) ---- */
  const step1to2 = crossFade(frame, 100, 5, 5);
  const mediumSelected = frame >= 115;
  const step2NextHighlight = frame >= 130 && frame < 140;

  /* ---- Phase 5: Region (140-175) ---- */
  const step2to3 = crossFade(frame, 140, 5, 5);
  const regionSelected = frame >= 155;
  const createHighlight = frame >= 165 && frame < 175;

  /* ---- Phase 6: Provisioning (175-220) ---- */
  const showProvisioning = frame >= 175 && frame < 220;
  const step3toProvision = crossFade(frame, 175, 5, 5);

  const provisionText =
    frame >= 210
      ? "Starting services..."
      : frame >= 195
        ? "Configuring network..."
        : "Allocating resources...";

  const provisionDone = frame >= 218;

  /* ---- Phase 7: Success (220-240) ---- */
  const showSuccess = frame >= 220;
  const successEntrance = slideUp(frame, 220, 10);

  const checkScale = interpolate(frame, [220, 230], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2.5)),
  });

  /* ================================================================ */
  /*  Wizard step content                                              */
  /* ================================================================ */

  const renderWizardContent = () => {
    /* ---- Provisioning state ---- */
    if (showSuccess) {
      return (
        <div
          style={{
            ...MODAL,
            opacity: successEntrance.opacity,
            transform: `translateY(${successEntrance.translateY}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            textAlign: "center",
          }}
        >
          {/* Green checkmark */}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "rgba(79, 211, 126, 0.14)",
              border: "2px solid rgba(79, 211, 126, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${checkScale})`,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 13l4 4L19 7"
                stroke="#4fd37e"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div
            style={{
              fontFamily,
              fontSize: 22,
              fontWeight: 700,
              color: "#f8f9fa",
            }}
          >
            Sandbox ready!
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 4,
            }}
          >
            <span
              style={{
                fontFamily: monoFamily,
                fontSize: 14,
                color: "#f8f9fa",
              }}
            >
              dev-sandbox-04
            </span>
            <span style={BADGE_RUNNING}>Running</span>
          </div>

          <div
            style={{
              fontFamily: monoFamily,
              fontSize: 32,
              fontWeight: 700,
              color: "#4fd37e",
              marginTop: 8,
            }}
          >
            0:58
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 13,
              color: "rgba(164, 173, 187, 0.82)",
              marginTop: -8,
            }}
          >
            Provisioning time
          </div>
        </div>
      );
    }

    if (showProvisioning) {
      const provOpacity = step3toProvision.inOpacity;
      return (
        <div
          style={{
            ...MODAL,
            opacity: provOpacity,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            textAlign: "center",
          }}
        >
          {/* Spinner */}
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              border: "2px solid rgba(255, 255, 255, 0.1)",
              borderTopColor: "#61bcff",
              transform: `rotate(${frame * 12}deg)`,
            }}
          />

          <div
            style={{
              fontFamily,
              fontSize: 18,
              fontWeight: 600,
              color: "#f8f9fa",
            }}
          >
            Creating sandbox...
          </div>

          <span style={provisionDone ? BADGE_RUNNING : BADGE_PROVISIONING}>
            {provisionDone ? "Running" : "Provisioning"}
          </span>

          <div
            style={{
              fontFamily: monoFamily,
              fontSize: 13,
              color: "rgba(164, 173, 187, 0.82)",
              minHeight: 20,
            }}
          >
            {provisionText}
          </div>
        </div>
      );
    }

    /* ---- Wizard steps ---- */
    if (wizardStep === 1) {
      const stepOpacity = fadeIn(frame, 55, 10);
      return (
        <div style={{ ...MODAL, opacity: stepOpacity }}>
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#f8f9fa",
              }}
            >
              Create Sandbox
            </div>
            <StepIndicator current={1} total={3} />
          </div>

          {/* OS Label */}
          <div
            style={{
              fontFamily: monoFamily,
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "rgba(196, 200, 210, 0.64)",
              marginBottom: 12,
            }}
          >
            Operating System
          </div>

          {/* OS Cards */}
          <div style={{ display: "flex", gap: 12, marginBottom: 28 }}>
            {(["Linux", "Windows", "macOS"] as const).map((os) => (
              <div
                key={os}
                style={{
                  ...(linuxSelected && os === "Linux"
                    ? CARD_OPTION_SELECTED
                    : CARD_OPTION),
                  flex: 1,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    marginBottom: 6,
                  }}
                >
                  {os === "Linux" ? "\uD83D\uDC27" : os === "Windows" ? "\u2B1C" : "\uF8FF"}
                </div>
                <div
                  style={{
                    fontFamily,
                    fontSize: 14,
                    fontWeight: 600,
                    color: "#f8f9fa",
                  }}
                >
                  {os}
                </div>
              </div>
            ))}
          </div>

          {/* Next button */}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div
              style={{
                ...BTN_PRIMARY,
                opacity: step1NextHighlight ? 1 : 0.5,
                transform: step1NextHighlight ? "scale(1.04)" : "scale(1)",
              }}
            >
              Next
            </div>
          </div>
        </div>
      );
    }

    if (wizardStep === 2) {
      const inOp =
        frame < 105
          ? interpolate(frame, [100, 105], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1;

      return (
        <div style={{ ...MODAL, opacity: inOp }}>
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#f8f9fa",
              }}
            >
              Create Sandbox
            </div>
            <StepIndicator current={2} total={3} />
          </div>

          {/* Config Label */}
          <div
            style={{
              fontFamily: monoFamily,
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "rgba(196, 200, 210, 0.64)",
              marginBottom: 12,
            }}
          >
            Configuration
          </div>

          {/* Config Cards */}
          <div style={{ display: "flex", gap: 12, marginBottom: 28 }}>
            {(
              [
                { name: "Small", cpu: "2 vCPU", ram: "4 GB" },
                { name: "Medium", cpu: "4 vCPU", ram: "8 GB" },
                { name: "Large", cpu: "8 vCPU", ram: "16 GB" },
              ] as const
            ).map((cfg) => (
              <div
                key={cfg.name}
                style={{
                  ...(mediumSelected && cfg.name === "Medium"
                    ? CARD_OPTION_SELECTED
                    : CARD_OPTION),
                  flex: 1,
                }}
              >
                <div
                  style={{
                    fontFamily,
                    fontSize: 15,
                    fontWeight: 600,
                    color: "#f8f9fa",
                    marginBottom: 6,
                  }}
                >
                  {cfg.name}
                </div>
                <div
                  style={{
                    fontFamily: monoFamily,
                    fontSize: 12,
                    color: "rgba(164, 173, 187, 0.82)",
                  }}
                >
                  {cfg.cpu} &middot; {cfg.ram}
                </div>
              </div>
            ))}
          </div>

          {/* Next button */}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div
              style={{
                ...BTN_PRIMARY,
                opacity: step2NextHighlight ? 1 : 0.5,
                transform: step2NextHighlight ? "scale(1.04)" : "scale(1)",
              }}
            >
              Next
            </div>
          </div>
        </div>
      );
    }

    if (wizardStep === 3) {
      const inOp =
        frame < 145
          ? interpolate(frame, [140, 145], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1;

      return (
        <div style={{ ...MODAL, opacity: inOp }}>
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#f8f9fa",
              }}
            >
              Create Sandbox
            </div>
            <StepIndicator current={3} total={3} />
          </div>

          {/* Region Label */}
          <div
            style={{
              fontFamily: monoFamily,
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "rgba(196, 200, 210, 0.64)",
              marginBottom: 12,
            }}
          >
            Region
          </div>

          {/* Region options */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              marginBottom: 20,
            }}
          >
            {["us-east-1", "eu-west-1", "ap-south-1"].map((region) => (
              <div
                key={region}
                style={{
                  ...(regionSelected && region === "us-east-1"
                    ? CARD_OPTION_SELECTED
                    : CARD_OPTION),
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                {/* Radio indicator */}
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    border:
                      regionSelected && region === "us-east-1"
                        ? "2px solid #61bcff"
                        : "2px solid rgba(255, 255, 255, 0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {regionSelected && region === "us-east-1" && (
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "#61bcff",
                      }}
                    />
                  )}
                </div>
                <span
                  style={{
                    fontFamily: monoFamily,
                    fontSize: 14,
                    color: "#f8f9fa",
                  }}
                >
                  {region}
                </span>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div
            style={{
              fontFamily: monoFamily,
              fontSize: 12,
              color: "rgba(164, 173, 187, 0.82)",
              marginBottom: 20,
              padding: "10px 14px",
              background: "rgba(255, 255, 255, 0.03)",
              borderRadius: 6,
              border: "1px solid rgba(255, 255, 255, 0.06)",
            }}
          >
            Linux &middot; Medium &middot; us-east-1
          </div>

          {/* Create Sandbox button */}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div
              style={{
                ...BTN_GREEN,
                opacity: createHighlight ? 1 : 0.5,
                transform: createHighlight ? "scale(1.04)" : "scale(1)",
              }}
            >
              Create Sandbox
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  /* ================================================================ */
  /*  Render                                                           */
  /* ================================================================ */

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: DASH_BG,
        fontFamily,
        position: "relative",
        overflow: "hidden",
        opacity: dashboardOpacity,
      }}
    >
      {/* ---- Dashboard content ---- */}
      <div style={{ padding: "28px 36px" }}>
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 24,
              fontWeight: 700,
              color: "#f8f9fa",
            }}
          >
            Sandboxes
          </div>
          <div style={newBtnStyle}>+ New Sandbox</div>
        </div>

        {/* Metric cards */}
        <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
          <MetricCard label="Active" value="2 Running" />
          <MetricCard label="Credits" value="$12.40" />
        </div>

        {/* Table */}
        <div
          style={{
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: 8,
            overflow: "hidden",
          }}
        >
          {/* Header row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr",
              background: "rgba(255, 255, 255, 0.02)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
            }}
          >
            <div style={TABLE_HEADER}>Name</div>
            <div style={TABLE_HEADER}>Status</div>
            <div style={TABLE_HEADER}>Region</div>
            <div style={TABLE_HEADER}>OS</div>
          </div>

          {/* Row 1 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr",
              alignItems: "center",
              background: ROW_BG,
              borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
            }}
          >
            <div style={{ ...TABLE_CELL, fontFamily: monoFamily }}>
              dev-agent-01
            </div>
            <div style={TABLE_CELL}>
              <span style={BADGE_RUNNING}>Running</span>
            </div>
            <div style={{ ...TABLE_CELL, color: "rgba(164, 173, 187, 0.82)" }}>
              us-east
            </div>
            <div style={{ ...TABLE_CELL, color: "rgba(164, 173, 187, 0.82)" }}>
              Linux
            </div>
          </div>

          {/* Row 2 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr",
              alignItems: "center",
              background: ROW_BG,
            }}
          >
            <div style={{ ...TABLE_CELL, fontFamily: monoFamily }}>
              test-env-03
            </div>
            <div style={TABLE_CELL}>
              <span style={BADGE_STOPPED}>Stopped</span>
            </div>
            <div style={{ ...TABLE_CELL, color: "rgba(164, 173, 187, 0.82)" }}>
              eu-west
            </div>
            <div style={{ ...TABLE_CELL, color: "rgba(164, 173, 187, 0.82)" }}>
              Linux
            </div>
          </div>
        </div>
      </div>

      {/* ---- Modal overlay ---- */}
      {showModal && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `rgba(0, 0, 0, ${backdropOpacity})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              transform: `translateY(${modalEntrance.translateY}px)`,
              opacity: modalEntrance.opacity,
              display: "flex",
              justifyContent: "center",
              width: "100%",
            }}
          >
            {renderWizardContent()}
          </div>
        </div>
      )}
    </div>
  );
};
