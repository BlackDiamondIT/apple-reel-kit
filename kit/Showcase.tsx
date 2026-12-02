// Showcase (30 fps, 1080x1920, ~27.8 s): token sheet, then every component animating, plus three composed example
// frames (notification stack over a phone, Dynamic Island live counter, approval alert), then parts (a 3-piece
// envelope rig) and the rule book in motion (tier captions, chapter chip, kicks, pulses, a 3D flip, transitions).
import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { sys, SHADOW } from "./tokens";
import { AppleFonts, AppleScope, useSec, springAt, clamp, mix, useApple } from "./scope";
import { AppleStage } from "./Stage";
import { Caption } from "./Caption";
import { Phone } from "./Phone";
import { AppIcon, APPS, Glass, Squircle, Chip, Pill } from "./primitives";
import { NotificationStack, Sheet, Alert, InsetList, NotificationBanner } from "./surfaces";
import { Widget, ChartCard, MapCard, MailCard } from "./cards";
import { DynamicIsland } from "./DynamicIsland";
import { Counter, ProgressRing, SearchField } from "./controls";
import { TokenSheet } from "./TokenSheet";
import { Part, PartRig, registerParts } from "./Part";
import { Pulse } from "./pulses";
import { StageCamera, ChapterLayer } from "./camera";
import { ChapterChip } from "./ChapterChip";
import { TierCaption } from "./TierCaption";
import { Perspective, Flip } from "./Motion3D";

export const SEGMENTS: { id: string; t0: number; t1: number; C: React.FC }[] = [];
const seg = (id: string, dur: number, C: React.FC) => {
  const t0 = SEGMENTS.length ? SEGMENTS[SEGMENTS.length - 1].t1 : 0;
  SEGMENTS.push({ id, t0, t1: t0 + dur, C });
};

// ---------- 1. tokens ----------
const S1: React.FC = () => <TokenSheet animate />;

// ---------- 2. notification stack over a phone (example frame 1) ----------
const HomeScreen: React.FC<{ t: number }> = ({ t }) => {
  const apps = ["pipeline", "relay", "northstar", "beacon", "atlas", "ledgerly", "slate", "spark", "shipyard", "pulse", "relay", "northstar"] as (keyof typeof APPS)[];
  const names = ["Pipeline", "Relay", "Northstar", "Beacon", "Atlas", "Ledgerly", "Slate", "Spark AI", "Shipyard", "Pulse", "Outbox", "Reports"];
  return (
    <AppleScope>
      <HomeGrid apps={apps} names={names} t={t} />
    </AppleScope>
  );
};
const HomeGrid: React.FC<{ apps: (keyof typeof APPS)[]; names: string[]; t: number }> = ({ apps, names }) => {
  const P = useP();
  const icon = 62, mx = 27, pitchX = (402 - 2 * mx - icon) / 3;
  const dockApps: (keyof typeof APPS)[] = ["relay", "pipeline", "northstar", "slate"];
  return (
    <>
      {apps.map((a, i) => {
        const c = i % 4, r = Math.floor(i / 4);
        return <AppIcon key={i} app={{ ...APPS[a], name: names[i] }} size={P(icon)} x={P(mx + c * pitchX)} y={P(468 + r * 96)} label shadow />;
      })}
      <Glass x={P(12)} y={P(874 - 12 - 92)} w={P(402 - 24)} h={P(92)} r={P(38)} material="ultraThin">
        {dockApps.map((a, i) => <AppIcon key={i} app={a} size={P(62)} x={P(18 + i * ((378 - 36 - 62) / 3))} y={P(15)} />)}
      </Glass>
    </>
  );
};
const useP = () => {
  const s = useApplePt();
  return (n: number) => n * s;
};
const useApplePt = () => useApple().pt;

const S2: React.FC = () => {
  const t = useSec();
  return (
    <>
      <AppleStage variant="light" t={t + 2.4} />
      <Caption text="Leads land / *while you sleep*" at={0.05} eyebrow="Notification stack · over a phone" />
      <Phone x={170} y={560} width={740} wallpaper="dusk" mode="dark" t={t}>
        <HomeScreen t={t} />
        <AppleScope mode="light">
          <NotificationStack t={t} gap={8} items={[
            { at: 0.35, app: "pipeline", title: "New lead · Moonbeam Bakery", body: "Asked for a quote on 200 party boxes. Budget $3k.", time: "now", lines: 2 },
            { at: 0.85, app: "relay", title: "Priya Shah", body: "Yes! Thursday 2pm works. Sending the brief tonight.", time: "now", lines: 2 },
            { at: 1.35, app: "northstar", title: "ROAS up 38% this week", body: "The fall promo is beating target by $1,240.", time: "now", lines: 2 },
            { at: 1.85, app: "ledgerly", title: "Payment received", body: "$2,400.00 from Copper Kettle Cafe · Invoice #1043", time: "now", lines: 1 },
          ].map((n) => ({ ...n, at: n.at }))} />
        </AppleScope>
      </Phone>
    </>
  );
};

// ---------- 3. Dynamic Island with a live counter (example frame 2) ----------
const IslandExpanded: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const A = useApple();
  const p = A.p;
  const v = clamp((t - at - 0.3) / 1.6);
  const goal = 150, val = 128;
  const fill = (val / goal) * (1 - Math.pow(1 - v, 3));
  return (
    <div style={{ position: "absolute", inset: 0, color: "#fff" }}>
      <AppIcon app="pipeline" size={p(30)} x={p(22)} y={p(20)} />
      <div style={{ position: "absolute", left: p(62), top: p(20), fontSize: p(15), lineHeight: `${p(16)}px`, fontWeight: 600, color: "rgba(255,255,255,.62)" }}>Pipeline</div>
      <div style={{ position: "absolute", left: p(62), top: p(36), fontSize: p(15), lineHeight: `${p(16)}px`, fontWeight: 600 }}>New leads today</div>
      <div style={{ position: "absolute", right: p(22), top: p(22), display: "flex", alignItems: "center", gap: p(5), fontSize: p(13), fontWeight: 700, color: sys("green", "dark") }}>
        <div style={{ width: p(7), height: p(7), borderRadius: "50%", background: sys("green", "dark"), opacity: 0.55 + 0.45 * Math.sin(t * 6) }} />LIVE
      </div>
      <div style={{ position: "absolute", left: p(20), top: p(60) }}>
        <Counter from={42} to={val} at={at + 0.3} duration={1.6} t={t} size={p(52)} color="#fff" weight={700} />
      </div>
      <div style={{ position: "absolute", right: p(22), top: p(70), textAlign: "right" }}>
        <div className="ap-tnum" style={{ fontSize: p(20), fontWeight: 700, color: sys("green", "dark") }}>+$18.4k</div>
        <div style={{ fontSize: p(13), fontWeight: 500, color: "rgba(255,255,255,.6)" }}>pipeline value</div>
      </div>
      <div style={{ position: "absolute", left: p(22), right: p(22), top: p(128), height: p(6), borderRadius: p(3), background: "rgba(255,255,255,.18)" }}>
        <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: p(3), background: sys("green", "dark") }} />
      </div>
      <div style={{ position: "absolute", right: p(22), top: p(138), fontSize: p(11), fontWeight: 600, color: "rgba(255,255,255,.55)" }}>Goal 150</div>
    </div>
  );
};
// lock-screen Live Activity: the same data as the island, as a dark glass card
const LiveActivityCard: React.FC<{ t: number; at: number; y: number }> = ({ t, at, y }) => {
  const A = useApple();
  const p = A.p;
  const W = 888, H = p(110);
  const e = springAt(t - at, "snappy");
  const v = clamp((t - 1.45) / 1.6);
  return (
    <div style={{ position: "absolute", left: 96, top: y, width: W, height: H, transform: `translateY(${(1 - e) * 60}px)` }}>
      <Glass w={W} h={H} r={p(26)} material="regular" mode="dark" opacity={clamp(e * 1.6)}>
        <AppIcon app="pipeline" size={p(40)} x={p(16)} y={p(16)} />
        <div style={{ position: "absolute", left: p(68), top: p(17), color: "#fff" }}>
          <div style={{ fontSize: p(15), fontWeight: 600 }}>New leads today</div>
          <div style={{ fontSize: p(13), color: "rgba(235,235,245,.6)", fontWeight: 500 }}>Search · Social · Video</div>
        </div>
        <div style={{ position: "absolute", right: p(16), top: p(10) }}>
          <Counter from={42} to={128} at={1.45} duration={1.6} t={t} size={p(34)} color="#fff" />
        </div>
        <div style={{ position: "absolute", left: p(16), right: p(16), top: p(80), height: p(6), borderRadius: p(3), background: "rgba(255,255,255,.16)" }}>
          <div style={{ width: `${(mix(42, 128, 1 - Math.pow(1 - v, 3)) / 150) * 100}%`, height: "100%", borderRadius: p(3), background: sys("green", "dark") }} />
        </div>
      </Glass>
    </div>
  );
};
const S3: React.FC = () => {
  const t = useSec();
  const pt = 2.5;
  const EXP = 1.15;
  return (
    <AppleScope mode="dark" pt={pt}>
      <AppleStage variant="dark" t={t + 5} />
      <Caption text="Watch it *count up* live" at={0.05} accent="green" eyebrow="Dynamic Island · live activity" />
      <DynamicIsland t={t} y={640} compactAt={0.35} expandAt={EXP} rim
        lead={<AppIcon app="pipeline" size={pt * 24} />}
        trail={<span className="ap-tnum" style={{ color: sys("green", "dark"), fontSize: pt * 15, fontWeight: 700 }}>+42</span>}
        expanded={<IslandExpanded t={t} at={EXP} />} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1140, display: "flex", justifyContent: "center", gap: 18 }}>
        <Chip label="Social  +64" color="blue" icon="megaphone" t={t} at={EXP + 0.6} mode="dark" />
        <Chip label="Search  +41" color="orange" icon="search" t={t} at={EXP + 0.75} mode="dark" />
        <Chip label="Video  +23" color="pink" icon="play" t={t} at={EXP + 0.9} mode="dark" />
      </div>
      <LiveActivityCard t={t} at={0.6} y={1290} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontSize: 30, fontWeight: 500, color: "rgba(235,235,245,.6)", opacity: clamp((t - EXP - 1) * 3) }}>Updated 2 seconds ago</div>
    </AppleScope>
  );
};

// ---------- 4. widgets + rings + chips ----------
const RingsCard: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const A = useApple();
  const W = A.p(158), e = springAt(t - at, "snappy");
  const rows: [string, string, string][] = [["Calls", "18/20", "red"], ["Emails", "42/60", "green"], ["Meetings", "5/6", "cyan"]];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: W, transform: `scale(${mix(0.86, 1, e)})` }}>
      <Squircle w={W} h={W} r={A.p(22)} fill="#1C1C1E" shadow={SHADOW.card(A.pt * 0.6)} opacity={clamp(e * 1.8)}>
        <ProgressRing rings={[{ value: 0.9, color: "red" }, { value: 0.7, color: "green" }, { value: 0.83, color: "cyan" }]} size={A.p(70)} x={A.p(14)} y={A.p(14)} at={at + 0.2} t={t} mode="dark" />
        <div style={{ position: "absolute", right: A.p(12), top: A.p(22), textAlign: "right" }}>
          <Counter to={86} at={at + 0.25} duration={1.3} t={t} size={A.p(24)} color="#fff" suffix="%" suffixScale={0.6} />
          <div style={{ fontSize: A.p(11), lineHeight: `${A.p(13)}px`, fontWeight: 600, color: "rgba(235,235,245,.6)" }}>of daily<br />goal</div>
        </div>
        <div style={{ position: "absolute", left: A.p(14), right: A.p(14), top: A.p(100) }}>
          {rows.map(([n, v, c]) => (
            <div key={n} style={{ display: "flex", fontSize: A.p(12), lineHeight: `${A.p(16)}px`, fontWeight: 600 }}>
              <span style={{ color: sys(c as "red", "dark"), flex: 1 }}>{n}</span><span className="ap-tnum" style={{ color: "#fff" }}>{v}</span>
            </div>
          ))}
        </div>
      </Squircle>
    </div>
  );
};
const S4: React.FC = () => {
  const t = useSec();
  const pt = 2.55;
  const W = 338 * pt, X = (1080 - W) / 2, small = 158 * pt, gap = (338 - 316) * pt;
  return (
    <AppleScope pt={pt}>
      <AppleStage variant="light" t={t + 7.6} />
      <Caption text="Your numbers, / *at a glance*" at={0.05} eyebrow="Widgets · small / medium · rings" />
      <Widget size="small" kind="stat" t={t} at={0.25} x={X} y={540} seed={1}
        data={{ label: "Revenue", glyph: "dollar", color: "green", value: 48210, prefix: "$", delta: "12.4%", caption: "vs last wk", spark: [12, 14, 13, 17, 16, 21, 20, 25, 27, 26, 31] }} />
      <RingsCard t={t} at={0.35} x={X + small + gap} y={540} />
      <Widget size="medium" kind="chart" t={t} at={0.5} x={X} y={540 + small + gap} seed={2}
        data={{ label: "Ad spend", glyph: "megaphone", color: "indigo", value: "$8,420", delta: "▼ 6% cost per lead", up: true, bars: [820, 1140, 980, 1320, 1210, 1460, 1490], labels: ["M", "T", "W", "T", "F", "S", "S"] }} />
      <div style={{ position: "absolute", left: X, top: 540 + 2 * (small + gap) + 10, width: W, display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Chip label="Social" color="blue" icon="megaphone" t={t} at={0.9} />
        <Chip label="Search" color="orange" icon="search" t={t} at={1.0} />
        <Chip label="Video" color="pink" icon="play" t={t} at={1.1} />
        <Chip label="4.2x ROAS" color="green" icon="bolt" filled t={t} at={1.25} />
      </div>
    </AppleScope>
  );
};

// ---------- 5. app screen + sheet with toggles ----------
const S5: React.FC = () => {
  const t = useSec();
  return (
    <>
      <AppleStage variant="light" t={t + 9.8} />
      <Caption text="Turn on / *auto follow-up*" at={0.05} y={190} eyebrow="Sheet · inset list · toggles" />
      <Phone x={197} y={508} width={686} wallpaper="#F2F2F7" mode="light" t={t}>
        <AutomationsScreen t={t} />
      </Phone>
    </>
  );
};
const AutomationsScreen: React.FC<{ t: number }> = ({ t }) => {
  const A = useApple();
  const p = A.p;
  const sheetW = A.frame.w - p(16);
  return (
    <>
      <div style={{ position: "absolute", left: p(16), top: p(98), fontSize: p(34), fontWeight: 700, letterSpacing: "-0.01em", color: A.c.label }}>Automations</div>
      <InsetList t={t} at={0.1} y={p(150)} header="Active" rows={[
        { title: "New lead follow-up", icon: "bolt", color: "orange", detail: "On" },
        { title: "Weekly ROAS report", icon: "chart", color: "indigo", detail: "Mon 9:00" },
        { title: "Invoice reminders", icon: "dollar", color: "green", detail: "3 days" },
        { title: "Review requests", icon: "star", color: "yellow", detail: "Off" },
      ]} />
      <InsetList t={t} at={0.25} y={p(430)} header="Channels" rows={[
        { title: "Relay", app: "relay", detail: "2 inboxes" },
        { title: "Pipeline", app: "pipeline", accessory: "badge", badge: 12 },
      ]} />
      <Sheet t={t} at={0.7} height={350} title="Follow-up rules">
        <InsetList t={t} at={0.85} x={p(16)} y={0} w={sheetW - p(32)} rows={[
          { title: "Reply within 5 minutes", icon: "clock", color: "blue", accessory: "toggle", on: true, switchAt: 1.25 },
          { title: "Use Spark AI drafts", icon: "sparkle", color: "purple", accessory: "toggle", on: true, switchAt: 1.5 },
          { title: "Ask before sending", icon: "lock", color: "gray", accessory: "toggle", on: true },
          { title: "Quiet hours 9 pm – 7 am", icon: "bell", color: "red", accessory: "toggle", on: true, switchAt: 1.75 },
        ]} />
      </Sheet>
    </>
  );
};

// ---------- 6. approval alert (example frame 3) ----------
const S6: React.FC = () => {
  const t = useSec();
  const pt = 2.55;
  const W = 338 * pt;
  return (
    <AppleScope pt={pt}>
      <AppleStage variant="light" t={t + 12.2} />
      <Caption text="Nothing sends / *without your OK*" at={0.05} eyebrow="Alert · approval" />
      <Widget size="large" kind="list" t={t} at={0.1} x={(1080 - W) / 2} y={560} seed={3}
        data={{ label: "Follow-ups queued", glyph: "send", color: "blue", count: "12", items: [
          { title: "Moonbeam Bakery", sub: "Party box quote · 2m ago", color: "blue" },
          { title: "Copper Kettle Cafe", sub: "Catering renewal · 14m", color: "blue" },
          { title: "Northside Fitness", sub: "Free trial offer · 32m", color: "blue" },
          { title: "Lumen Med Spa", sub: "Spring promo · 1h", color: "blue" },
          { title: "Oak & Ivy Interiors", sub: "Portfolio request · 2h", color: "blue" },
        ] }} />
      <AppleScope pt={2.75}>
        <Alert t={t} at={0.55} app="spark" title="Send 12 follow-ups?" message="Spark drafted replies to 12 new leads. Review or send them now." cancel="Review" confirm="Approve" pressAt={1.75} doneLabel="Sent" y={980} />
      </AppleScope>
    </AppleScope>
  );
};

// ---------- 7. map + line chart ----------
const S7: React.FC = () => {
  const t = useSec();
  return (
    <AppleScope pt={2.55}>
      <AppleStage variant="light" t={t + 14.6} />
      <Caption text="Find clients / *near you*" at={0.05} accent="teal" eyebrow="Map card · line chart" />
      <MapCard w={888} h={700} x={96} y={540} t={t} at={0.1} user={{ x: 0.42, y: 0.43 }}
        title="14 businesses within 2 mi" subtitle="Running ads now · sorted by spend"
        pins={[
          { x: 0.2, y: 0.3, color: "blue", glyph: "heart", label: "Bright Smile" },
          { x: 0.68, y: 0.22, color: "orange", glyph: "building", label: "Copper Kettle Cafe" },
          { x: 0.58, y: 0.5, color: "green", glyph: "bolt", label: "Northside Fitness" },
          { x: 0.22, y: 0.64, color: "pink", glyph: "sparkle", label: "Lumen Med Spa" },
          { x: 0.86, y: 0.66, color: "purple", glyph: "star", label: "Oak & Ivy" },
        ]} />
      <ChartCard kind="line" w={888} h={540} x={96} y={1280} t={t} at={0.35} color="teal" title="Leads per day" value="1,284" delta="18%"
        data={[62, 80, 74, 110, 98, 140, 172, 160, 205, 248, 236, 290]} labels={["1", "", "", "4", "", "", "7", "", "", "10", "", "12"]} glyph="person2" />
    </AppleScope>
  );
};

// ---------- 8. search + results + buttons ----------
const S8: React.FC = () => {
  const t = useSec();
  const pt = 2.55;
  return (
    <AppleScope pt={pt}>
      <AppleStage variant="light" t={t + 16.8} />
      <Caption text="Search / *every* lead" at={0.05} eyebrow="Search field · list · buttons" />
      <SearchField text="bakeries near me" w={888} x={96} y={540} t={t} at={0.25} cps={22} focusAt={0.1} />
      <InsetList t={t} at={1.15} y={700} w={888} x={96} stagger={0.06} rows={[
        { title: "Moonbeam Bakery", subtitle: "4.9 ★ · 0.8 mi · ads running", icon: "heart", color: "blue" },
        { title: "Juniper & Rye", subtitle: "4.7 ★ · 1.3 mi · No ads", icon: "heart", color: "teal" },
        { title: "Little Fern Florist", subtitle: "4.8 ★ · 2.1 mi · search ads", icon: "heart", color: "indigo" },
        { title: "Saltwater Books", subtitle: "4.6 ★ · 2.4 mi · Ads paused", icon: "heart", color: "pink" },
      ]} />
      <div style={{ position: "absolute", left: 96, top: 1440, display: "flex", gap: 22 }}>
        <Pill label="Add to Pipeline" icon="plus" variant="filled" size="large" t={t} at={1.5} pressAt={2.0} />
        <Pill label="Export" icon="arrowUpRight" variant="tinted" size="large" t={t} at={1.6} />
      </div>
    </AppleScope>
  );
};

// ---------- 9. mail compose -> send -> banner ----------
const S9: React.FC = () => {
  const t = useSec();
  const pt = 2.55;
  return (
    <AppleScope pt={pt}>
      <AppleStage variant="light" t={t + 19} />
      <Caption text="Draft it. / *Send it.*" at={0.05} eyebrow="Mail compose · banner" />
      <MailCard w={888} x={96} y={560} t={t} at={0.1} typeAt={0.45} cps={75} sendAt={2.05}
        to="Priya Shah" subject="Your Q3 ad audit is ready"
        body={"Hi Priya, your audit is attached. Quick win: move 20% of spend to short video and cost per lead drops to about $14. Free Thursday at 2?"} />
      <AppleScope pt={2.75}>
        <NotificationBanner t={t} at={2.25} y={600} n={{ app: "relay", title: "Sent to Priya Shah", body: "Your Q3 ad audit is ready · 1 attachment", time: "now", lines: 1 }} />
      </AppleScope>
    </AppleScope>
  );
};

// ---------- 10. parts: glossy objects, one of them cut into pieces ----------
// Sizes of the sample parts in public/parts (same numbers as public/parts/parts.json).
registerParts({ parts: {
  coin: { size: [748, 897] }, gavel: { size: [859, 943] }, gear_blue: { size: [900, 972] }, brain: { size: [900, 907] },
  star: { size: [808, 781] }, trophy: { size: [893, 997] },
  "envelope/back": { size: [616, 716] }, "envelope/front": { size: [616, 716] }, "envelope/letter": { size: [1079, 1292] },
} });
const S10: React.FC = () => {
  const t = useSec();
  // envelope = 3 pieces: back (base), letter (slides out on its own spring, then floats), front pocket (covers the letter)
  const lift = springAt(t - 0.7, "bouncy");
  const strike = t < 1.5 ? 0 : -25 * Math.sin(Math.PI * clamp((t - 1.5) / 0.18)); // gavel strike about its handle end
  const spin = Math.cos(Math.max(0, t - 1.0) * 5); // coin turn on scaleX
  return (
    <AppleScope float={0} drift={1}>
      <AppleStage variant="light" t={t + 21} />
      <Caption text="Objects come apart / *piece by piece*" at={0.05} eyebrow="Parts · PartRig" />
      <PartRig base="envelope/back" x={540} y={1000} w={500} t={t} at={0.15} spring="pop" seed={1}
        pieces={[
          { src: "envelope/letter", x: 0.21, y: 0.22, w: 0.62, move: (tt) => ({ dy: -0.47 * clamp(lift) + 0.01 * Math.sin(tt * 2.6), rot: -4 * clamp(lift) }) },
          { src: "envelope/front" },
        ]} />
      <Part src="coin" x={230} y={1500} w={190} t={t} at={0.5} spring="pop" sx={Math.abs(spin) < 0.1 ? 0.1 : Math.abs(spin)} seed={2} />
      <Part src="gavel" x={850} y={1520} w={240} t={t} at={0.35} spring="pop" anchor={[0.92, 0.92]} rot={strike} seed={3} />
      <Pulse kind="burst" x={760} y={1420} t={t} at={1.62} color="blue" color2="yellow" />
    </AppleScope>
  );
};

// ---------- 11. the rule book in motion: tier captions, chapter chip, kicks, pulses, 3D, transitions ----------
const S11_STEPS = [{ t: 0, label: "One hero at a time", step: 1 }, { t: 1.37, label: "Then flip it", step: 2 }];
const S11: React.FC = () => {
  const t = useSec();
  const tr = [{ t: 1.2, kind: "whip" as const }, { t: 2.6, kind: "sweep" as const }];
  const accent = sys("blue", "light");
  return (
    <AppleScope float={0} drift={1}>
      <AppleStage variant="light" t={t + 24} />
      <StageCamera t={t} kicks={[{ t: 0.45, peak: 0.02, pivot: [540, 1000] }, { t: 2.05, peak: 0.04, pivot: [540, 1000] }]} nudges={[{ t: 0.9, dx: 8, dy: -5, zoom: 0.006 }]}>
        <ChapterLayer t={t} transitions={tr}>
          {t < 1.37 ? (
            <>
              <Widget size="medium" kind="stat" t={t} at={0.3} x={96} y={820} data={{ label: "Replies sent", glyph: "send", color: "blue", value: 1284, delta: "18%", up: true, spark: [2, 3, 3, 5, 4, 6, 8] }} />
              <Pulse kind="ring" x={540} y={1000} t={t} at={0.45} r={160} />
            </>
          ) : (
            <Perspective>
              <Flip x={240} y={760} w={600} h={480} t={t} at={1.75} front={<FlatCard label="Before" color="orange" />} back={<FlatCard label="After" color="green" />} />
              <Pulse kind="glow" x={540} y={1000} w={600} h={480} t={t} at={2.05} color="green" />
            </Perspective>
          )}
        </ChapterLayer>
      </StageCamera>
      <ChapterChip t={t} chips={S11_STEPS} total={2} mode="light" accent={accent} />
      <TierCaption t={t} x={96} y={256} w={888} size={88} capTopMin={266} mode="light" accent={accent} words={t < 1.37
        ? [{ text: "Captions", t: 0.05 }, { text: "with", t: 0.2 }, { text: "tiers", t: 0.35, tier: 2, style: "highlight" }, { text: "SLAM", t: 0.6, tier: 3 }]
        : [{ text: "Win", t: 1.37, tier: 1 }, { text: "rate", t: 1.5 }, { text: "+48%", t: 1.65, tier: 2, style: "count", color: "green" }]} />
    </AppleScope>
  );
};
const FlatCard: React.FC<{ label: string; color: "orange" | "green" }> = ({ label, color }) => (
  <Squircle w={600} h={480} r={70} fill={sys(color)} shadow={SHADOW.float()}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 110, fontWeight: 800, letterSpacing: "-0.03em" }}>{label}</div>
  </Squircle>
);

seg("tokens", 2.4, S1);
seg("notifications", 2.6, S2);
seg("island", 2.6, S3);
seg("widgets", 2.2, S4);
seg("sheet", 2.4, S5);
seg("alert", 2.4, S6);
seg("map", 2.2, S7);
seg("search", 2.2, S8);
seg("mail", 2.8, S9);
seg("parts", 2.6, S10);
seg("rulebook", 3.4, S11);
export const SHOWCASE_SECONDS = SEGMENTS[SEGMENTS.length - 1].t1;

export const Showcase: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill className="ap-root" style={{ background: "#F2F2F7" }}>
      <AppleFonts />
      {SEGMENTS.map((s) => {
        const a = Math.round(s.t0 * fps), b = Math.round(s.t1 * fps);
        return (
          <Sequence key={s.id} from={a} durationInFrames={b - a} name={s.id}>
            <s.C />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
