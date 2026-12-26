import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  Sprout,
  Factory,
  Warehouse,
  MapPin,
  CalendarDays,
  Clock,
  Store,
  ClipboardList,
  FlaskConical,
  Handshake,
  Scale,
  Truck,
  BadgeCheck,
  IndianRupee,
  Wallet,
  MessageCircle,
  CheckCircle2,
  ChevronDown,
  Share2,
  RotateCcw,
  ArrowRight,
  Smartphone,
} from "lucide-react";

import Header from "./StandardHeader";
import { ROUTES } from "../routes/routeConfig";
import Footer from "../components/Common/Footer";
import { VARIANTS, TRANSITIONS, PRESETS } from "../animations";
import { Button, Card } from "../components/ui";
import { cn } from "../utils/cn";
import { createSwadeshiMelaRegistration } from "../services/api";
import useAuthStore from "../store/authStore";
import MelaDashboard from "./MelaDashboard";

// ═══════════════════════════════════════════════════════════════════════════
// SETTINGS — mela se pehle yahan bharein
// ═══════════════════════════════════════════════════════════════════════════
// Registration K2 server par jaata hai:
// POST /k2uApi/references/swadeshi-mela/registrations/ (services/api/modules/events).
// Server fail ho to visitor ko WhatsApp par bhejne ka option milta hai.
const WHATSAPP = "919522258836";
// In numbers se login karne par hi "Dashboard" (registrations panel) dikhta hai.
// Dhyan: ye sirf UI me chhupata hai — asli rok backend API par honi chahiye.
const MELA_ADMIN_MOBILES = ["9302929617"];
// Itne ms me server jawab na de to error + WhatsApp option dikhao.
const SEND_TIMEOUT_MS = 20000;
const WHATSAPP_LABEL = "95222 58836";
const SHARE_URL = "https://krishikutumb.com/events/mela";

// [ ] wale placeholders asli jaankari se badlein.
const EVENT_INFO = {
  place: {
    hi: "महारानी लक्ष्मीबाई मैदान (मिडिल स्कूल मैदान), हरदा, मध्य प्रदेश।",
    en: "Maharani Laxmibai Maidan (Middle School Ground), Harda, Madhya Pradesh",
  },
  dates: {
    hi: "24 दिसंबर 2026 से 3 जनवरी 2027 तक",
    en: "24 December 2026 – 3 January 2027",
  },
  hours: { hi: "2 PM to 8 PM", en: "2 PM to 8 PM" },
  stall: { hi: "89", en: "89" },
  // Registration ke upar wali chhoti info card ke liye chhote roop.
  hoursShort: { hi: "दोपहर 2 से रात 8 बजे", en: "2 PM to 8 PM" },
  placeShort: {
    hi: "महारानी लक्ष्मीबाई मैदान, हरदा",
    en: "Maharani Laxmibai Maidan, Harda",
  },
  until: { hi: "3 जनवरी 2027 तक", en: "Until 3 January 2027" },
};

// K2 app screens (public/Images). Aur screenshots ho to yahan jodein.
const SCREENS = [
  {
    src: "/Images/Home1Screen.png",
    hi: "FPO का होम, सदस्य और कारोबार",
    en: "FPO home, members and business",
  },
  {
    src: "/Images/Home2Screen.png",
    hi: "सदस्य के खेत, पिकअप और डिलीवरी",
    en: "A member’s farms, pickup and delivery",
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// CONTENT (hi / en)
// ═══════════════════════════════════════════════════════════════════════════
const AUDIENCES = [
  {
    icon: Sprout,
    title: { hi: "किसान और FPO", en: "Farmers and FPOs" },
    need: { hi: "गेहूँ या दूसरी उपज बेचनी है", en: "Selling wheat or other produce" },
    ask: {
      hi: "गाँव, लगभग मात्रा और कटाई का महीना बताइए। हो सके तो थोड़ा नमूना लाइए।",
      en: "Tell us the village, approximate quantity and harvest month. Bring a small sample if you can.",
    },
    then: {
      hi: "हमारी टीम फ़ोन करके सैंपल और शर्तों की बात करेगी।",
      en: "Our team will call about a sample and the terms.",
    },
    cta: { hi: "उपज बेचनी है", en: "I want to sell" },
    pick: "sell",
  },
  {
    icon: Factory,
    title: { hi: "मिल, व्यापारी, प्रोसेसर", en: "Mills, traders, processors" },
    need: { hi: "तय मानक का माल चाहिए", en: "Need produce to a specification" },
    ask: {
      hi: "किस्म, मात्रा, मानक और डिलीवरी की जगह लिखकर दीजिए।",
      en: "Give the variety, quantity, specification and delivery point in writing.",
    },
    then: {
      hi: "हम देखेंगे कि माल कहाँ मिल सकता है, फिर शर्तों की बात होगी।",
      en: "We check where it can be sourced, then discuss terms.",
    },
    cta: { hi: "माल चाहिए", en: "I need produce" },
    pick: "buy",
  },
  {
    icon: Warehouse,
    title: {
      hi: "गोदाम, काँटा, ट्रांसपोर्ट",
      en: "Godown, weighbridge, transport",
    },
    need: { hi: "साथ में काम करना है", en: "Want to work together" },
    ask: {
      hi: "सेवा, जगह और क्षमता बताइए।",
      en: "Tell us the service, location and capacity.",
    },
    then: {
      hi: "काम के हिसाब से शर्तें तय होंगी।",
      en: "Terms are set for each job.",
    },
    cta: { hi: "सेवा दर्ज करें", en: "Register a service" },
    pick: "partner",
  },
];

const STEPS = [
  {
    icon: ClipboardList,
    title: { hi: "उपज या ज़रूरत बताइए", en: "Tell us what you have or need" },
    desc: { hi: "क्या, कितना, कहाँ और कब", en: "What, how much, where and when" },
  },
  {
    icon: FlaskConical,
    title: { hi: "सैंपल और जाँच", en: "Sample and check" },
    desc: {
      hi: "खरीदार के मानक से मिलान",
      en: "Compared with the buyer’s specification",
    },
  },
  {
    icon: Handshake,
    title: { hi: "शर्तें तय", en: "Agree the terms" },
    desc: {
      hi: "नीचे की पाँचों बातें, दोनों तरफ़ से",
      en: "The five points below, from both sides",
    },
  },
  {
    icon: Scale,
    title: { hi: "तौल और ग्रेडिंग", en: "Weigh and grade" },
    desc: { hi: "सौदे के हिसाब से", en: "As the deal requires" },
  },
  {
    icon: Truck,
    title: { hi: "सप्लाई", en: "Supply" },
    desc: { hi: "तय जगह और समय पर", en: "At the agreed place and time" },
  },
];

const TERMS = [
  {
    icon: BadgeCheck,
    title: { hi: "क्वालिटी", en: "Quality" },
    desc: {
      hi: "क्या जाँचेंगे और कितनी सीमा मान्य है",
      en: "What is tested and the accepted limits",
    },
  },
  {
    icon: Scale,
    title: { hi: "तौल", en: "Weight" },
    desc: {
      hi: "कहाँ तुलेगा और किसकी पर्ची चलेगी",
      en: "Where it is weighed and whose slip counts",
    },
  },
  {
    icon: IndianRupee,
    title: { hi: "भाव", en: "Price" },
    desc: {
      hi: "क्या दर है और कौन सी कटौती है",
      en: "The rate and any deductions",
    },
  },
  {
    icon: Wallet,
    title: { hi: "भुगतान", en: "Payment" },
    desc: {
      hi: "कितना, कब और किस तरीके से",
      en: "How much, when and by which mode",
    },
  },
  {
    icon: Truck,
    title: { hi: "डिलीवरी", en: "Delivery" },
    desc: {
      hi: "कहाँ, कब और भाड़ा कौन देगा",
      en: "Place, date and who pays for transport",
    },
  },
];

const FAQS = [
  {
    q: {
      hi: "क्या मेले में ही भाव मिल जाएगा?",
      en: "Will I get a price at the Mela?",
    },
    a: {
      hi: "पक्का भाव सैंपल, मात्रा और डिलीवरी देखने के बाद ही बताया जा सकता है।",
      en: "A firm rate needs a sample, the quantity and the delivery terms first.",
    },
  },
  {
    q: {
      hi: "पंजीकरण के बाद खरीद पक्की है?",
      en: "Does registering guarantee a purchase?",
    },
    a: {
      hi: "नहीं। खरीद सैंपल, गुणवत्ता जाँच और आपसी शर्तों पर निर्भर है।",
      en: "No. Purchase depends on the sample, quality checks and agreed terms.",
    },
  },
  {
    q: {
      hi: "उपज बेचने के लिए ऐप चाहिए?",
      en: "Do I need the app to sell produce?",
    },
    a: {
      hi: "नहीं। यहाँ फ़ॉर्म भरें, WhatsApp करें या स्टॉल पर लिखवाएँ।",
      en: "No. Fill the form here, send a WhatsApp message or have it written down at the stall.",
    },
  },
];

// Registration types — order = picker order.
const PICKS = [
  {
    id: "sell",
    title: { hi: "उपज बेचनी है", en: "I want to sell produce" },
    sub: {
      hi: "किसान, FPO, एग्रीगेटर, सप्लायर",
      en: "Farmers, FPOs, aggregators, suppliers",
    },
  },
  {
    id: "buy",
    title: { hi: "माल खरीदना है", en: "I need commodities" },
    sub: {
      hi: "व्यापारी, मिल, प्रोसेसर, संस्था",
      en: "Traders, mills, processors, institutions",
    },
  },
  {
    id: "source",
    title: { hi: "कोई खास उपज ढूँढनी है", en: "I need something sourced" },
    sub: {
      hi: "तय किस्म, ग्रेड या क्षेत्र की उपज",
      en: "A set variety, grade or region",
    },
  },
  {
    id: "partner",
    title: { hi: "साथ में काम करना है", en: "I want to partner" },
    sub: {
      hi: "गोदाम, काँटा, ग्रेडिंग, ट्रांसपोर्ट",
      en: "Godown, weighbridge, grading, transport",
    },
  },
  {
    id: "k2",
    title: { hi: "K2 के बारे में जानना है", en: "I want to explore K2" },
    sub: { hi: "FPO और दूसरे इच्छुक लोग", en: "FPOs and others interested" },
  },
];
const PICK_IDS = PICKS.map((p) => p.id);

// field: [label hi, label en, error hi, error en]
const FIELDS = {
  name: ["आपका नाम", "Your name", "नाम लिखें", "Enter your name"],
  phone: [
    "मोबाइल नंबर",
    "Mobile number",
    "10 अंकों का मोबाइल नंबर लिखें",
    "Enter a 10-digit mobile number",
  ],
  firm: [
    "कंपनी या FPO",
    "Company or FPO",
    "कंपनी या FPO का नाम लिखें",
    "Enter the company or FPO name",
  ],
  place: [
    "गाँव और ज़िला",
    "Village and district",
    "गाँव और ज़िला लिखें",
    "Enter the village and district",
  ],
  crop: ["कौन सी उपज", "Commodity", "उपज का नाम लिखें", "Enter the commodity"],
  qty: [
    "लगभग मात्रा (क्विंटल)",
    "Approximate quantity (quintals)",
    "लगभग मात्रा लिखें",
    "Enter an approximate quantity",
  ],
  when: [
    "कब मिलेगी (महीना)",
    "Ready in which month",
    "महीना लिखें",
    "Enter the month",
  ],
  deliver: [
    "डिलीवरी की जगह",
    "Delivery location",
    "डिलीवरी की जगह लिखें",
    "Enter the delivery location",
  ],
  need: ["कब तक चाहिए", "Needed by", "समय लिखें", "Enter when you need it"],
  spec: [
    "किस्म, ग्रेड या मानक",
    "Variety, grade or specification",
    "किस्म या ग्रेड लिखें",
    "Enter the variety or grade",
  ],
  service: ["कौन सी सेवा", "Service", "सेवा लिखें", "Enter the service"],
  city: [
    "जगह और ज़िला",
    "Location and district",
    "जगह लिखें",
    "Enter the location",
  ],
  cap: ["क्षमता", "Capacity", "क्षमता लिखें", "Enter the capacity"],
};

// Form field → backend key. name/phone top-level jaate hain, baaki formData me.
const API_KEYS = {
  name: "fullName",
  phone: "mobileNumber",
  firm: "companyOrFpo",
  place: "villageAndDistrict",
  crop: "commodity",
  qty: "quantityQuintals",
  when: "readyMonth",
  deliver: "deliveryLocation",
  need: "neededBy",
  spec: "varietyGradeSpecification",
  service: "service",
  city: "locationAndDistrict",
  cap: "capacity",
};
const FIELD_FOR_API_KEY = Object.fromEntries(
  Object.entries(API_KEYS).map(([field, key]) => [key, field]),
);

const FIELD_SETS = {
  sell: ["name", "phone", "place", "crop", "qty", "when"],
  buy: ["firm", "name", "phone", "crop", "qty", "deliver", "need"],
  source: ["firm", "name", "phone", "crop", "spec", "qty", "deliver", "need"],
  partner: ["name", "phone", "service", "city", "cap"],
  k2: ["firm", "name", "phone", "city"],
};

const NEXT_STEPS = {
  sell: [
    ["हमारी टीम आपको फ़ोन करेगी।", "Our team will call you."],
    [
      "सैंपल कब और कहाँ लेना है, यह तय होगा।",
      "We fix when and where to take a sample.",
    ],
    [
      "जाँच के बाद पाँचों शर्तों पर बात होगी।",
      "After the check, we discuss the five terms.",
    ],
  ],
  buy: [
    [
      "हमारी टीम मानक और समय पक्के करने के लिए फ़ोन करेगी।",
      "Our team will call to confirm the specification and timing.",
    ],
    ["हम देखेंगे कि माल कहाँ मिल सकता है।", "We check where it can be sourced."],
    ["सैंपल और शर्तों पर बात होगी।", "We discuss the sample and terms."],
  ],
  source: [
    ["हम देखेंगे कि यह उपज कहाँ मिल सकती है।", "We check where this can be sourced."],
    ["हमारी टीम आपसे बात करेगी।", "Our team will speak to you."],
  ],
  partner: [
    [
      "हमारी टीम सेवा और क्षमता पर बात करेगी।",
      "Our team will discuss the service and capacity.",
    ],
    ["काम के हिसाब से शर्तें तय होंगी।", "Terms are set for each job."],
  ],
  k2: [
    [
      "हमारी टीम K2 दिखाने का समय तय करेगी।",
      "Our team will arrange a time to show you K2.",
    ],
  ],
};

const SECTION_LINKS = [
  { id: "who", hi: "किसके लिए", en: "Who it is for" },
  { id: "how", hi: "कैसे होगा", en: "How it works" },
  { id: "k2", hi: "K2 ऐप", en: "K2 app" },
  { id: "faq", hi: "सवाल", en: "Questions" },
];

// ─── Helpers ────────────────────────────────────────────────────────────────
// +91 / 0 prefix hata ke 10 digit.
const normalizePhone = (v) =>
  v.replace(/[^0-9]/g, "").replace(/^(?:91|0)(?=[6-9][0-9]{9}$)/, "");
const isFieldValid = (key, value) =>
  key === "phone"
    ? /^[6-9][0-9]{9}$/.test(normalizePhone(value))
    : value.trim().length > 0;

const SHARE_TEXT = `Want to sell wheat or other produce? Meet Krishi Kutumb at the Swadeshi Mela: ${SHARE_URL}`;

const readUrlState = () => {
  const params = new URLSearchParams(window.location.search);
  const hashMatch = window.location.hash.match(/^#register(?:-([a-z0-9]+))?$/);
  const fromHash =
    hashMatch && PICK_IDS.includes(hashMatch[1]) ? hashMatch[1] : null;
  // QR codes ?i=sell|buy|source|partner|k2 le kar aate hain.
  const fromQr = PICK_IDS.includes(params.get("i")) ? params.get("i") : null;
  return {
    // Default Hindi; ?lang=en se English.
    lang: params.get("lang") === "en" ? "en" : "hi",
    source: params.get("s") || "web",
    pick: fromHash || fromQr,
  };
};

// ─── Hero illustration (truck with grain sacks) ─────────────────────────────
const Sack = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) scale(.24)`}>
    <path
      d="M40 640Q-14 400 44 190Q150 130 300 160Q450 130 556 190Q614 400 560 640Q300 690 40 640z"
      fill="#d6b47c"
    />
    <path
      d="M420 668Q486 400 440 150Q520 166 556 190Q614 400 560 640Q500 660 420 668z"
      fill="#bf9857"
    />
    <path
      d="M64 194Q110 40 300 84Q490 40 536 194Q300 262 64 194z"
      fill="#e8cd9b"
    />
    <path
      d="M60 198Q300 270 540 198"
      fill="none"
      stroke="#7a5a1e"
      strokeWidth="12"
    />
  </g>
);

const TruckIllustration = () => (
  <svg viewBox="0 -70 700 380" aria-hidden="true" className="w-full h-auto">
    <Sack x={20} y={-50} />
    <Sack x={158} y={-58} />
    <Sack x={296} y={-50} />
    <path d="M10 70H452V240H10z" fill="#e2b23f" />
    <path
      d="M98 70V240M186 70V240M274 70V240M362 70V240"
      stroke="#5a3f10"
      strokeWidth="6"
    />
    <path
      d="M462 240V60Q462 44 478 44H580Q598 44 608 60L664 150Q676 164 676 182V240z"
      fill="#fff"
      stroke="#15803d"
      strokeWidth="4"
    />
    <path d="M500 74H574L620 150H500z" fill="#bbf7d0" />
    <path d="M0 236H690V260H0z" fill="#14532d" />
    {[110, 220, 570].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="262" r="46" fill="#14532d" />
        <circle cx={cx} cy="262" r="19" fill="#d6b47c" />
      </g>
    ))}
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// REGISTRATION FORM
// ═══════════════════════════════════════════════════════════════════════════
const RegistrationForm = ({ pick, lang, source, t, onDone }) => {
  const fields = FIELD_SETS[pick];
  const meta = PICKS.find((p) => p.id === pick);
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((k) => [k, ""])),
  );
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  // Fail hone par yahan WhatsApp link rehta hai (fallback ke liye).
  const [failed, setFailed] = useState(null);
  // Server ki validation galtiyan: { fieldKey: "message" }.
  const [serverErrors, setServerErrors] = useState({});
  const inputRefs = useRef({});
  const consentRef = useRef(null);

  const invalid = (k) => tried && !isFieldValid(k, values[k]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTried(true);
    const bad = fields.filter((k) => !isFieldValid(k, values[k]));
    if (bad.length) {
      inputRefs.current[bad[0]]?.focus();
      return;
    }
    if (!consent) {
      consentRef.current?.focus();
      return;
    }

    const data = Object.fromEntries(
      fields.map((k) => [
        k,
        k === "phone" ? normalizePhone(values[k]) : values[k].trim(),
      ]),
    );

    const text = [
      `Swadeshi Mela registration: ${meta.title.en}`,
      ...fields.map((k) => `${FIELDS[k][1]}: ${data[k]}`),
      "Consent to contact: Yes",
      `Source: ${source}`,
    ].join("\n");
    const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

    setSending(true);
    setFailed(null);
    setServerErrors({});
    const result = await createSwadeshiMelaRegistration(
      {
        registrationType: pick,
        fullName: data.name,
        mobileNumber: data.phone,
        formData: Object.fromEntries(
          fields
            .filter((k) => k !== "name" && k !== "phone")
            .map((k) => [API_KEYS[k], data[k]]),
        ),
      },
      { timeout: SEND_TIMEOUT_MS },
    );
    setSending(false);

    if (result.success) {
      onDone(null);
      return;
    }

    // Jo galtiyan kisi field se judi hain, unhe usi field ke neeche dikhao.
    const byField = {};
    Object.entries(result.fieldErrors || {}).forEach(([key, msg]) => {
      const field = FIELD_FOR_API_KEY[key];
      if (field && fields.includes(field)) byField[field] = msg;
    });
    if (Object.keys(byField).length) {
      setServerErrors(byField);
      inputRefs.current[fields.find((k) => byField[k])]?.focus();
      return;
    }
    setFailed(wa);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <h3 className="text-xl md:text-2xl font-semibold text-gray-900">
        {t(meta.title)}
      </h3>

      {fields.map((k) => {
        const [lh, le, eh, ee] = FIELDS[k];
        const isPhone = k === "phone";
        const serverMsg = serverErrors[k];
        const bad = invalid(k) || Boolean(serverMsg);
        return (
          <div key={k}>
            <label
              htmlFor={`mela-${k}`}
              className="block text-sm font-semibold text-gray-800 mb-1.5"
            >
              {lang === "hi" ? lh : le}
            </label>
            <input
              id={`mela-${k}`}
              ref={(el) => (inputRefs.current[k] = el)}
              name={k}
              type={isPhone ? "tel" : "text"}
              inputMode={isPhone || k === "qty" ? "numeric" : "text"}
              autoComplete={
                k === "name" ? "name" : isPhone ? "tel-national" : "off"
              }
              maxLength={120}
              value={values[k]}
              onChange={(e) => {
                setValues((v) => ({ ...v, [k]: e.target.value }));
                if (serverMsg) {
                  setServerErrors((errs) => {
                    const next = { ...errs };
                    delete next[k];
                    return next;
                  });
                }
              }}
              aria-invalid={bad}
              aria-describedby={`mela-e-${k}`}
              className={cn(
                "w-full h-12 rounded-xl border bg-white px-4 text-base text-gray-900 outline-none transition",
                "focus:border-green-600 focus:ring-2 focus:ring-green-100",
                bad ? "border-red-400" : "border-gray-300",
              )}
            />
            {bad && (
              <p
                id={`mela-e-${k}`}
                role="alert"
                className="mt-1 text-sm font-medium text-red-600"
              >
                {invalid(k) ? (lang === "hi" ? eh : ee) : serverMsg}
              </p>
            )}
          </div>
        );
      })}

      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            ref={consentRef}
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-describedby="mela-e-consent"
            className="mt-1 h-5 w-5 shrink-0 accent-green-700"
          />
          <span className="text-sm text-gray-700 leading-relaxed">
            {t({
              hi: "कृषि कुटुंब यह जानकारी मेरी पूछताछ के लिए रख सकता है और मुझसे फ़ोन, SMS या WhatsApp पर संपर्क कर सकता है।",
              en: "Krishi Kutumb may keep these details for my enquiry and contact me by phone, SMS or WhatsApp.",
            })}
          </span>
        </label>
        {tried && !consent && (
          <p
            id="mela-e-consent"
            role="alert"
            className="mt-1 text-sm font-medium text-red-600"
          >
            {t({
              hi: "आगे बढ़ने के लिए सहमति पर टिक करें।",
              en: "Tick the box so we can contact you.",
            })}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={sending}
        whileHover={PRESETS.hover.scaleSlight}
        whileTap={PRESETS.tap.scaleDown}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2"
      >
        {sending
          ? t({ hi: "भेजा जा रहा है…", en: "Sending…" })
          : t({ hi: "पंजीकरण भेजें", en: "Send registration" })}
      </Button>

      {failed && (
        <div role="alert" className="space-y-2">
          <p className="text-sm font-medium text-red-600">
            {t({
              hi: "जानकारी नहीं पहुँची। दोबारा भेजें या नीचे दबाकर WhatsApp पर भेजें।",
              en: "Your details did not reach us. Try again, or send them on WhatsApp below.",
            })}
          </p>
          <a
            href={failed}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onDone(failed)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 underline"
          >
            <MessageCircle className="w-4 h-4" />
            {t({
              hi: `WhatsApp पर भेजें (${WHATSAPP_LABEL})`,
              en: `Send on WhatsApp (${WHATSAPP_LABEL})`,
            })}
          </a>
        </div>
      )}

      <p className="text-xs text-gray-500 leading-relaxed">
        {t({
          hi: "यह पूछताछ है। भाव, खरीद और सप्लाई जाँच और आपसी शर्तों के बाद तय होती है।",
          en: "This is an enquiry. Price, purchase and supply are settled after quality checks and agreed terms.",
        })}
      </p>
    </form>
  );
};

const DoneView = ({ pick, waLink, t, onAgain }) => (
  <div role="status" className="space-y-5">
    <div className="flex items-start gap-3">
      <CheckCircle2 className="w-8 h-8 text-green-700 shrink-0" />
      <h3 className="text-xl md:text-2xl font-semibold text-gray-900">
        {waLink
          ? t({ hi: "WhatsApp में “भेजें” दबाइए", en: "Press Send in WhatsApp" })
          : t({ hi: "आपकी जानकारी मिल गई", en: "We have your details" })}
      </h3>
    </div>

    {waLink && (
      <div className="space-y-3">
        <p className="text-gray-600">
          {t({
            hi: "आपकी जानकारी संदेश में लिखी है। भेजने के बाद ही वह हम तक पहुँचेगी।",
            en: "Your details are written in the message. They reach us only after you send it.",
          })}
        </p>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-white font-semibold hover:bg-green-800 transition"
        >
          <MessageCircle className="w-4 h-4" />
          {t({ hi: "WhatsApp खोलें", en: "Open WhatsApp" })}
        </a>
      </div>
    )}

    <div>
      <h4 className="font-semibold text-gray-900 mb-2">
        {t({ hi: "अब क्या होगा", en: "What happens next" })}
      </h4>
      <ol className="space-y-2">
        {NEXT_STEPS[pick].map(([hi, en], i) => (
          <li key={en} className="flex gap-3 text-gray-700">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-800">
              {i + 1}
            </span>
            {t({ hi, en })}
          </li>
        ))}
      </ol>
    </div>

    <p className="text-gray-600">
      {t({
        hi: `मेले में हैं? स्टॉल ${EVENT_INFO.stall.hi} पर आकर बात करें।`,
        en: `At the Mela? Talk to us at stall ${EVENT_INFO.stall.en}.`,
      })}
    </p>

    <div className="flex flex-wrap gap-3">
      {pick === "sell" && (
        <a
          href={`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-green-700 px-5 py-3 font-semibold text-green-800 hover:bg-green-50 transition"
        >
          <Share2 className="w-4 h-4" />
          {t({
            hi: "गाँव में किसी और को भेजें",
            en: "Send to someone in your village",
          })}
        </a>
      )}
      <button
        type="button"
        onClick={onAgain}
        className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-800 hover:bg-gray-50 transition"
      >
        <RotateCcw className="w-4 h-4" />
        {t({ hi: "एक और पंजीकरण", en: "Register again" })}
      </button>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════
// PAGE
// ═══════════════════════════════════════════════════════════════════════════
const SectionHeading = ({ eyebrow, title, desc, center = false }) => (
  <div className={cn("pb-10", center && "text-center")}>
    {eyebrow && (
      <Motion.h5
        className="text-green-700 font-semibold mb-2 uppercase tracking-wide"
        variants={VARIANTS.sectionFadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={PRESETS.viewport}
      >
        {eyebrow}
      </Motion.h5>
    )}
    <Motion.h2
      className="text-3xl md:text-4xl font-semibold pb-3 font-serif text-gray-900"
      variants={VARIANTS.sectionFadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={PRESETS.viewport}
    >
      {title}
    </Motion.h2>
    {desc && (
      <Motion.p
        className={cn("text-gray-600 max-w-2xl", center && "mx-auto")}
        variants={VARIANTS.sectionFadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={PRESETS.viewport}
      >
        {desc}
      </Motion.p>
    )}
  </div>
);

const SwadeshiMela = () => {
  const [initial] = useState(readUrlState);
  const [lang, setLang] = useState(initial.lang);
  const [pick, setPick] = useState(initial.pick || "sell");
  const [done, setDone] = useState(null); // null | { waLink }
  const [formKey, setFormKey] = useState(0); // naya form = fresh state
  const [openFaq, setOpenFaq] = useState(null);
  const registerRef = useRef(null);
  const formRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  // /events/mela/register → sirf registration wala hissa.
  const registerOnly = location.pathname === ROUTES.SWADESHI_MELA_REGISTER;
  // /events/mela/dashboard → registrations panel (sirf mela admin).
  const dashboardView = location.pathname === ROUTES.SWADESHI_MELA_DASHBOARD;
  const subView = registerOnly || dashboardView;
  const isLoggedIn = useAuthStore((st) => st.isLoggedIn);
  const loginMobile = useAuthStore((st) => st.profile?.mobileNumber);
  const isMelaAdmin =
    isLoggedIn &&
    MELA_ADMIN_MOBILES.includes(
      String(loginMobile || "")
        .replace(/\D/g, "")
        .slice(-10),
    );
  const pendingSection = useRef(null);

  // View badalne par: registration view upar se khule; main page par
  // wapas aaye to jis section ka link dabaya tha wahan scroll ho.
  useEffect(() => {
    if (subView) {
      window.scrollTo({ top: 0 });
      return;
    }
    const id = pendingSection.current;
    if (id) {
      pendingSection.current = null;
      requestAnimationFrame(() =>
        document
          .getElementById(id)
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }, [subView, location.pathname]);

  const t = useCallback((v) => v[lang], [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Option chunein → fresh form. Phone par form options ke neeche hota hai,
  // isliye seedha form par scroll.
  const scrollToRegister = useCallback((scroll) => {
    requestAnimationFrame(() => {
      const target =
        scroll === "form" || window.innerWidth < 860
          ? formRef.current
          : registerRef.current;
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const choose = useCallback(
    (id, scroll) => {
      setPick(id);
      setDone(null);
      setFormKey((k) => k + 1);
      if (scroll) scrollToRegister(scroll);
    },
    [scrollToRegister],
  );

  // #register-xxx links (andar ke CTA ya bahar se aaye link) aur QR ?i=xxx.
  useEffect(() => {
    if (initial.pick) {
      if (!window.location.hash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}#register-${initial.pick}`,
        );
      }
      // pick state pehle se URL se set hai — sirf scroll.
      scrollToRegister(true);
    }
    const onHash = () => {
      const { pick: next } = readUrlState();
      if (next) choose(next, true);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [choose, scrollToRegister, initial.pick]);

  const goRegister = (e, id) => {
    e.preventDefault();
    window.history.replaceState(null, "", `#register-${id}`);
    choose(id, true);
  };

  const openRegistration = (e) => {
    e.preventDefault();
    if (!registerOnly) {
      navigate({
        pathname: ROUTES.SWADESHI_MELA_REGISTER,
        search: location.search,
      });
    }
  };

  const openDashboard = (e) => {
    e.preventDefault();
    if (!dashboardView) {
      navigate({
        pathname: ROUTES.SWADESHI_MELA_DASHBOARD,
        search: location.search,
      });
    }
  };

  const scrollTo = (e, id) => {
    e.preventDefault();
    if (subView) {
      pendingSection.current = id;
      navigate({ pathname: ROUTES.SWADESHI_MELA, search: location.search });
      return;
    }
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={TRANSITIONS.default}
      lang={lang}
    >
      <Header />

      {/* ── In-page nav + language toggle ── */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between gap-4 h-14">
          <nav
            aria-label={t({ hi: "पेज के हिस्से", en: "Page sections" })}
            className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600"
          >
            {SECTION_LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => scrollTo(e, l.id)}
                className="hover:text-green-700 transition"
              >
                {t(l)}
              </a>
            ))}
            <a
              href={`${ROUTES.SWADESHI_MELA_REGISTER}${location.search}`}
              onClick={openRegistration}
              aria-current={registerOnly ? "page" : undefined}
              className={cn(
                "transition hover:text-green-700",
                registerOnly && "text-green-700 font-semibold",
              )}
            >
              {t({ hi: "पंजीकरण", en: "Registration" })}
            </a>
            {isMelaAdmin && (
              <a
                href={`${ROUTES.SWADESHI_MELA_DASHBOARD}${location.search}`}
                onClick={openDashboard}
                aria-current={dashboardView ? "page" : undefined}
                className={cn(
                  "transition hover:text-green-700",
                  dashboardView && "text-green-700 font-semibold",
                )}
              >
                {t({ hi: "डैशबोर्ड", en: "Dashboard" })}
              </a>
            )}
          </nav>
          <div className="md:hidden flex items-center gap-4 text-sm">
            <a
              href={`${ROUTES.SWADESHI_MELA}${location.search}`}
              onClick={(e) => {
                e.preventDefault();
                navigate({
                  pathname: ROUTES.SWADESHI_MELA,
                  search: location.search,
                });
              }}
              className={cn(
                "font-semibold",
                subView ? "text-gray-600" : "text-gray-800",
              )}
            >
              {t({ hi: "स्वदेशी मेला", en: "Swadeshi Mela" })}
            </a>
            <a
              href={`${ROUTES.SWADESHI_MELA_REGISTER}${location.search}`}
              onClick={openRegistration}
              aria-current={registerOnly ? "page" : undefined}
              className={cn(
                "font-medium",
                registerOnly ? "text-green-700" : "text-gray-600",
              )}
            >
              {t({ hi: "पंजीकरण", en: "Registration" })}
            </a>
            {isMelaAdmin && (
              <a
                href={`${ROUTES.SWADESHI_MELA_DASHBOARD}${location.search}`}
                onClick={openDashboard}
                aria-current={dashboardView ? "page" : undefined}
                className={cn(
                  "font-medium",
                  dashboardView ? "text-green-700" : "text-gray-600",
                )}
              >
                {t({ hi: "डैशबोर्ड", en: "Dashboard" })}
              </a>
            )}
          </div>
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center rounded-full border border-gray-200 bg-white p-1 shadow-sm"
          >
            {[
              { id: "en", label: "English" },
              { id: "hi", label: "हिंदी" },
            ].map((l) => (
              <button
                key={l.id}
                type="button"
                lang={l.id}
                aria-pressed={lang === l.id}
                onClick={() => setLang(l.id)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
                  lang === l.id
                    ? "bg-green-700 text-white"
                    : "text-gray-600 hover:text-green-700",
                )}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {dashboardView ? (
        isMelaAdmin ? (
          <MelaDashboard
            t={t}
            lang={lang}
            picks={PICKS}
            fields={FIELDS}
            fieldSets={FIELD_SETS}
            apiKeys={API_KEYS}
          />
        ) : (
          // Admin nahi (ya login nahi) → main mela page.
          <Navigate
            to={{ pathname: ROUTES.SWADESHI_MELA, search: location.search }}
            replace
          />
        )
      ) : (
        <>
          {/* Registration view me sirf form wala hissa dikhta hai. */}
          {/* ── Registration ── */}
          <section
            id="register"
            ref={registerRef}
            className="py-16 px-4 bg-gray-50 scroll-mt-24"
          >
            <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[1fr_1.2fr] items-start">
              <div>
                <SectionHeading
                  eyebrow={t({ hi: "पंजीकरण", en: "Register" })}
                  title={t({ hi: "मेले का पंजीकरण", en: "Mela registration" })}
                  desc={t({
                    hi: "आपको क्या काम है? एक विकल्प चुनकर फ़ॉर्म भरें।",
                    en: "What brings you here? Choose one and fill the form.",
                  })}
                />
                {/* Stall, samay, jagah — ek nazar me */}
                <Motion.div
                  className="-mt-4 mb-6 rounded-2xl bg-green-50 px-5 py-4"
                  variants={VARIANTS.sectionFadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={PRESETS.viewport}
                >
                  <p className="text-base md:text-lg font-semibold text-green-900">
                    {t({ hi: "स्टॉल", en: "Stall" })} {t(EVENT_INFO.stall)} ·{" "}
                    {t(EVENT_INFO.hoursShort)}
                  </p>
                  <p className="mt-1 text-sm text-green-800">
                    {t(EVENT_INFO.placeShort)} · {t(EVENT_INFO.until)}
                  </p>
                </Motion.div>
                <div
                  role="group"
                  aria-label={t({
                    hi: "पंजीकरण का प्रकार",
                    en: "Registration type",
                  })}
                  className="space-y-3"
                >
                  {PICKS.map((p) => {
                    const active = p.id === pick;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          choose(p.id, window.innerWidth < 860 ? "form" : false)
                        }
                        className={cn(
                          "w-full rounded-2xl border p-4 text-left transition",
                          active
                            ? "border-green-700 bg-green-700 text-white shadow-md"
                            : "border-gray-200 bg-white text-gray-900 hover:border-green-300",
                        )}
                      >
                        <span className="block font-semibold">
                          {t(p.title)}
                        </span>
                        <span
                          className={cn(
                            "block text-sm",
                            active ? "text-green-100" : "text-gray-500",
                          )}
                        >
                          {t(p.sub)}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-6 text-sm text-gray-600">
                  {t({ hi: "फ़ॉर्म नहीं भरना?", en: "Prefer to talk?" })}{" "}
                  <a
                    href={`https://wa.me/${WHATSAPP}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-green-700 hover:text-green-800"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t({
                      hi: `WhatsApp करें: ${WHATSAPP_LABEL}`,
                      en: `WhatsApp ${WHATSAPP_LABEL}`,
                    })}
                  </a>
                </p>
              </div>

              <div
                ref={formRef}
                tabIndex={-1}
                className="scroll-mt-24 rounded-2xl border border-green-100 bg-white p-6 md:p-8 shadow-sm outline-none"
              >
                {done ? (
                  <DoneView
                    pick={pick}
                    waLink={done.waLink}
                    t={t}
                    onAgain={() => choose(pick, "form")}
                  />
                ) : (
                  <RegistrationForm
                    key={`${pick}-${formKey}`}
                    pick={pick}
                    lang={lang}
                    source={initial.source}
                    t={t}
                    onDone={(waLink) => {
                      setDone({ waLink });
                      formRef.current?.focus({ preventScroll: true });
                      formRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "nearest",
                      });
                    }}
                  />
                )}
              </div>
            </div>
          </section>

          {!registerOnly && (
            <>
              {/* ── Hero ── */}
              <section className="pt-16 pb-12 px-6 md:px-16 bg-linear-to-b from-green-50 to-white">
                <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-2 items-center">
                  <Motion.div
                    className="space-y-6"
                    variants={VARIANTS.heroContainer}
                    initial="hidden"
                    animate="visible"
                  >
                    <Motion.div variants={VARIANTS.heroItem}>
                      <span className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-5 py-1.5 rounded-full text-sm font-medium">
                        <CalendarDays className="w-4 h-4" />
                        {t({
                          hi: "इवेंट · स्वदेशी मेला",
                          en: "Event · Swadeshi Mela",
                        })}
                      </span>
                    </Motion.div>

                    <Motion.h1
                      variants={VARIANTS.heroItem}
                      className="text-4xl md:text-6xl font-semibold leading-tight font-serif text-gray-900"
                    >
                      {lang === "hi" ? (
                        <>
                          कृषि उपज की
                          <br />
                          <span className="text-green-700">खरीद और सप्लाई</span>
                        </>
                      ) : (
                        <>
                          Farm produce,
                          <br />
                          <span className="text-green-700">
                            bought and supplied
                          </span>
                        </>
                      )}
                    </Motion.h1>

                    <Motion.p
                      variants={VARIANTS.heroItem}
                      className="text-gray-600 text-base md:text-lg max-w-xl"
                    >
                      {t({
                        hi: "किसान और FPO मेले में गेहूँ या दूसरी उपज बेचने की बात करें। मिल, व्यापारी और प्रोसेसर अपनी ज़रूरत का माल बताएँ।",
                        en: "Farmers and FPOs: talk to us at the Mela about selling wheat or other produce. Mills, traders and processors: tell us what you need.",
                      })}
                    </Motion.p>

                    <Motion.div
                      variants={VARIANTS.heroItem}
                      className="flex flex-col sm:flex-row gap-4 pt-2"
                    >
                      <Button
                        asMotion
                        whileHover={PRESETS.hover.scaleSlight}
                        whileTap={PRESETS.tap.scaleDown}
                        onClick={(e) => goRegister(e, "sell")}
                        className="inline-flex items-center justify-center gap-2"
                      >
                        {t({ hi: "उपज बेचनी है", en: "I want to sell" })}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                      <Button
                        asMotion
                        variant="ghost"
                        whileHover={PRESETS.hover.scaleSlight}
                        whileTap={PRESETS.tap.scaleDown}
                        onClick={(e) => goRegister(e, "buy")}
                      >
                        {t({ hi: "माल चाहिए", en: "I need produce" })}
                      </Button>
                    </Motion.div>
                  </Motion.div>

                  <Motion.div
                    className="hidden md:block"
                    variants={VARIANTS.sectionFadeUp}
                    initial="hidden"
                    animate="visible"
                  >
                    <TruckIllustration />
                  </Motion.div>
                </div>

                {/* Event details */}
                <Motion.dl
                  className="max-w-6xl mx-auto mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4"
                  variants={VARIANTS.cardContainer}
                  initial="hidden"
                  whileInView="visible"
                  viewport={PRESETS.viewportSmall}
                >
                  {[
                    {
                      icon: MapPin,
                      label: { hi: "जगह", en: "Place" },
                      value: EVENT_INFO.place,
                    },
                    {
                      icon: CalendarDays,
                      label: { hi: "तारीख", en: "Dates" },
                      value: EVENT_INFO.dates,
                    },
                    {
                      icon: Clock,
                      label: { hi: "समय", en: "Hours" },
                      value: EVENT_INFO.hours,
                    },
                    {
                      icon: Store,
                      label: { hi: "हमारा स्टॉल", en: "Our stall" },
                      value: EVENT_INFO.stall,
                    },
                  ].map(({ icon, label, value }) => {
                    const Icon = icon;
                    return (
                      <Motion.div
                        key={label.en}
                        variants={VARIANTS.cardItem}
                        className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm"
                      >
                        <dt className="flex items-center gap-2 text-sm font-medium text-gray-500">
                          <Icon className="w-4 h-4 text-green-700" />
                          {t(label)}
                        </dt>
                        <dd className="mt-1 text-lg font-semibold text-gray-900">
                          {t(value)}
                        </dd>
                      </Motion.div>
                    );
                  })}
                </Motion.dl>
              </section>

              {/* ── Who it is for ── */}
              <section id="who" className="py-16 px-4 bg-white scroll-mt-24">
                <div className="max-w-6xl mx-auto">
                  <SectionHeading
                    eyebrow={t({ hi: "किसके लिए", en: "Who it is for" })}
                    title={t({
                      hi: "आप किसलिए आए हैं?",
                      en: "What brings you here?",
                    })}
                  />
                  <Motion.div
                    className="grid gap-6 md:grid-cols-3"
                    variants={VARIANTS.cardContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={PRESETS.viewportSmall}
                  >
                    {AUDIENCES.map(
                      ({ icon, title, need, ask, then, cta, pick: id }) => {
                        const Icon = icon;
                        return (
                          <Card
                            asMotion
                            key={id}
                            variants={VARIANTS.cardItem}
                            whileHover={PRESETS.hover.liftSmall}
                            className="border border-green-100 text-left flex flex-col"
                          >
                            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-4">
                              <Icon className="w-6 h-6 text-green-700" />
                            </div>
                            <h3 className="font-semibold text-lg text-gray-900">
                              {t(title)}
                            </h3>
                            <p className="text-green-700 font-medium text-sm mb-3">
                              {t(need)}
                            </p>
                            <p className="text-gray-600 text-sm leading-relaxed mb-2">
                              {t(ask)}
                            </p>
                            <p className="text-gray-600 text-sm leading-relaxed">
                              {t(then)}
                            </p>
                            <a
                              href={`#register-${id}`}
                              onClick={(e) => goRegister(e, id)}
                              className="mt-auto pt-5 inline-flex items-center gap-1.5 font-semibold text-green-700 hover:text-green-800"
                            >
                              {t(cta)} <ArrowRight className="w-4 h-4" />
                            </a>
                          </Card>
                        );
                      },
                    )}
                  </Motion.div>
                </div>
              </section>

              {/* ── How it works ── */}
              <section id="how" className="py-16 px-4 bg-gray-50 scroll-mt-24">
                <div className="max-w-6xl mx-auto">
                  <SectionHeading
                    eyebrow={t({ hi: "प्रक्रिया", en: "Process" })}
                    title={t({ hi: "काम कैसे होगा", en: "How it works" })}
                  />
                  <Motion.ol
                    className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5"
                    variants={VARIANTS.cardContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={PRESETS.viewportSmall}
                  >
                    {STEPS.map(({ icon, title, desc }, i) => {
                      const Icon = icon;
                      return (
                        <Motion.li
                          key={title.en}
                          variants={VARIANTS.cardItem}
                          className="relative rounded-2xl bg-white border border-gray-100 p-5 shadow-sm"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-700 text-white font-bold">
                              {i + 1}
                            </span>
                            <Icon className="w-6 h-6 text-green-700" />
                          </div>
                          <h3 className="font-semibold text-gray-900">
                            {t(title)}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {t(desc)}
                          </p>
                        </Motion.li>
                      );
                    })}
                  </Motion.ol>
                </div>
              </section>

              {/* ── Terms first ── */}
              <section className="py-16 px-4 bg-white">
                <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[1fr_1.4fr] items-start">
                  <SectionHeading
                    eyebrow={t({ hi: "भरोसा", en: "Trust" })}
                    title={t({
                      hi: "पहले शर्तें साफ़, फिर सौदा",
                      en: "Terms first, then the deal",
                    })}
                    desc={t({
                      hi: "माल लदने से पहले ये पाँच बातें दोनों तरफ़ से तय होती हैं। खरीद सैंपल और गुणवत्ता जाँच पर निर्भर है।",
                      en: "Both sides settle these five points before loading. Purchase depends on a sample and quality checks.",
                    })}
                  />
                  <Motion.ul
                    className="divide-y divide-gray-100 rounded-2xl border border-green-100 bg-white shadow-sm"
                    variants={VARIANTS.cardContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={PRESETS.viewportSmall}
                  >
                    {TERMS.map(({ icon, title, desc }) => {
                      const Icon = icon;
                      return (
                        <Motion.li
                          key={title.en}
                          variants={VARIANTS.cardItem}
                          className="flex items-center gap-4 p-5"
                        >
                          <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5 text-green-700" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {t(title)}
                            </p>
                            <p className="text-sm text-gray-600">{t(desc)}</p>
                          </div>
                        </Motion.li>
                      );
                    })}
                  </Motion.ul>
                </div>
              </section>

              {/* ── K2 app ── */}
              <section
                id="k2"
                className="py-16 px-4 bg-green-50/60 scroll-mt-24"
              >
                <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-2 items-center">
                  <div>
                    <SectionHeading
                      eyebrow={t({ hi: "K2 ऐप", en: "K2 app" })}
                      title={t({
                        hi: "K2 ऐप की झलक",
                        en: "A look at the K2 app",
                      })}
                      desc={t({
                        hi: "K2 कृषि कुटुंब का ऐप है, जहाँ FPO और कृषि कारोबार अपना काम सँभालते हैं। उपज बेचने के लिए ऐप ज़रूरी नहीं है।",
                        en: "K2 is Krishi Kutumb’s app, where FPOs and agri businesses manage their work. You do not need it to sell produce.",
                      })}
                    />
                    <Button
                      asMotion
                      whileHover={PRESETS.hover.scaleSlight}
                      whileTap={PRESETS.tap.scaleDown}
                      onClick={(e) => goRegister(e, "k2")}
                      className="inline-flex items-center gap-2"
                    >
                      <Smartphone className="w-4 h-4" />
                      {t({
                        hi: "K2 के बारे में जानना है",
                        en: "I want to explore K2",
                      })}
                    </Button>
                  </div>
                  <Motion.ul
                    className="grid grid-cols-1 sm:grid-cols-[1.7fr_1fr] gap-6 items-end"
                    aria-label="K2 app screens"
                    variants={VARIANTS.cardContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={PRESETS.viewportSmall}
                  >
                    {SCREENS.map((s) => (
                      <Motion.li
                        key={s.src}
                        variants={VARIANTS.cardItem}
                        className="text-center"
                      >
                        <img
                          src={s.src}
                          alt={`K2: ${s.en}`}
                          loading="lazy"
                          className="mx-auto max-h-[26rem] w-full object-contain drop-shadow-md"
                        />
                        <p className="mt-3 text-sm font-medium text-gray-700">
                          {t(s)}
                        </p>
                      </Motion.li>
                    ))}
                  </Motion.ul>
                </div>
              </section>

              {/* ── FAQ ── */}
              <section id="faq" className="py-16 px-4 bg-white scroll-mt-24">
                <div className="max-w-3xl mx-auto">
                  <SectionHeading
                    center
                    eyebrow={t({ hi: "सवाल", en: "Questions" })}
                    title={t({ hi: "आम सवाल", en: "Common questions" })}
                  />
                  <div className="space-y-3">
                    {FAQS.map((f, i) => {
                      const open = openFaq === i;
                      return (
                        <div
                          key={f.q.en}
                          className="rounded-2xl border border-gray-200 bg-white"
                        >
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => setOpenFaq(open ? null : i)}
                            className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold text-gray-900"
                          >
                            {t(f.q)}
                            <ChevronDown
                              className={cn(
                                "w-5 h-5 shrink-0 text-green-700 transition-transform",
                                open && "rotate-180",
                              )}
                            />
                          </button>
                          {open && (
                            <Motion.p
                              variants={VARIANTS.slideDown}
                              initial="hidden"
                              animate="visible"
                              className="px-5 pb-5 text-gray-600"
                            >
                              {t(f.a)}
                            </Motion.p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </>
          )}
        </>
      )}

      <Footer />
    </Motion.div>
  );
};

export default SwadeshiMela;
