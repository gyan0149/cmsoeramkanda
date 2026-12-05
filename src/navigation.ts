// Single source for nav menu and routes; follows the JEPC website guideline (letter MIS/06/2023/181/4415).
export interface NavLeaf {
  label: string;
  hi: string;
  // Path relative to the site root; may hold a #section anchor.
  path: string;
  // Hover hint in Hindi: what opens on click.
  hint: string;
}

export interface NavItem extends NavLeaf {
  children?: NavLeaf[];
}

export const navItems: NavItem[] = [
  { label: "Home", hi: "होम", path: "", hint: "मुख्य पेज" },
  {
    label: "About Us",
    hi: "हमारे बारे में",
    path: "about",
    hint: "स्कूल, लक्ष्य, शिक्षक, समिति",
    children: [
      { label: "Our School", hi: "हमारा स्कूल", path: "about", hint: "स्कूल का इतिहास और जानकारी" },
      { label: "Vision & Mission", hi: "लक्ष्य और उद्देश्य", path: "vision-mission", hint: "स्कूल का लक्ष्य" },
      { label: "Principal's Message", hi: "प्रधानाध्यापक का संदेश", path: "principal", hint: "संदेश और सवाल-जवाब" },
      { label: "Faculty & Staff", hi: "शिक्षक व कर्मचारी", path: "teachers", hint: "शिक्षकों की जानकारी" },
      { label: "Management Committee", hi: "प्रबंधन समिति", path: "management-committee", hint: "SMC / SMDC सदस्य" },
      { label: "Mandatory Disclosure", hi: "अनिवार्य प्रकटीकरण", path: "mandatory-disclosure", hint: "CBSE के लिए ज़रूरी जानकारी" },
      { label: "Certificates", hi: "प्रमाण-पत्र", path: "certificates", hint: "स्कूल के सभी प्रमाण-पत्र" },
    ],
  },
  {
    label: "Academic",
    hi: "शैक्षणिक",
    path: "academics",
    hint: "पढ़ाई, हाउस, क्लब, छुट्टियाँ, फ़ीस, रिज़ल्ट",
    children: [
      { label: "Courses & Curriculum", hi: "पाठ्यक्रम", path: "academics", hint: "विषय और स्ट्रीम" },
      { label: "School House", hi: "स्कूल हाउस", path: "houses", hint: "छात्रों के हाउस" },
      { label: "School Clubs", hi: "स्कूल क्लब", path: "activities", hint: "खेल, कला, क्लब और गतिविधियाँ" },
      { label: "Holiday List", hi: "छुट्टियों की सूची", path: "holidays", hint: "साल भर की छुट्टियाँ" },
      { label: "Fee Structure", hi: "फ़ीस", path: "fees", hint: "फ़ीस की जानकारी" },
      { label: "Results", hi: "रिज़ल्ट", path: "results", hint: "रिज़ल्ट देखें और अपलोड करें" },
      { label: "Admissions", hi: "एडमिशन", path: "admissions", hint: "एडमिशन के नियम और कागज़ात" },
    ],
  },
  {
    label: "Infrastructure",
    hi: "भवन व सुविधाएँ",
    path: "infrastructure",
    hint: "भवन, मैदान, लाइब्रेरी, लैब",
    children: [
      { label: "School Building", hi: "स्कूल भवन", path: "infrastructure#building", hint: "स्कूल भवन" },
      { label: "Play Ground", hi: "खेल का मैदान", path: "infrastructure#playground", hint: "खेल का मैदान" },
      { label: "Library", hi: "पुस्तकालय", path: "infrastructure#library", hint: "पुस्तकालय" },
      { label: "Laboratory", hi: "प्रयोगशाला", path: "infrastructure#laboratory", hint: "लैब" },
      { label: "Hand Washing Unit", hi: "हाथ धोने की जगह", path: "infrastructure#hand-washing", hint: "हाथ धोने की जगह" },
      { label: "Toilets", hi: "शौचालय", path: "infrastructure#toilets", hint: "शौचालय" },
      { label: "Head Master Room", hi: "प्रधानाध्यापक कक्ष", path: "infrastructure#hm-room", hint: "प्रधानाध्यापक कक्ष" },
      { label: "Other Rooms", hi: "दूसरे कमरे", path: "infrastructure#other-rooms", hint: "कक्षाएँ और दूसरे कमरे" },
    ],
  },
  { label: "Achievements", hi: "उपलब्धियाँ", path: "achievements", hint: "स्कूल और छात्रों की उपलब्धियाँ" },
  { label: "News & Events", hi: "समाचार व कार्यक्रम", path: "notices", hint: "सूचनाएँ और कार्यक्रम" },
  { label: "Gallery", hi: "गैलरी", path: "gallery", hint: "फ़ोटो देखें और अपलोड करें" },
  { label: "Contact Us", hi: "संपर्क", path: "contact", hint: "फ़ोन, पता और नक्शा" },
  { label: "Alumni", hi: "पूर्व छात्र", path: "alumni", hint: "पूर्व छात्रों का पेज" },
  {
    label: "Others",
    hi: "अन्य",
    path: "school-information",
    hint: "AI, योजनाएँ, डाउनलोड",
    children: [
      { label: "AI Learning", hi: "AI से पढ़ाई", path: "ai", hint: "AI से पढ़ाई, क्विज़, करियर" },
      { label: "Welfare Schemes", hi: "सरकारी योजनाएँ", path: "schemes", hint: "छात्रवृत्ति और योजनाएँ" },
      { label: "Downloads", hi: "डाउनलोड", path: "downloads", hint: "फ़ॉर्म डाउनलोड करें" },
      { label: "School Information", hi: "स्कूल की जानकारी", path: "school-information", hint: "कक्षाएँ, शिक्षक, सुविधाएँ" },
    ],
  },
];

// Every menu entry in one flat list, without duplicates (for the footer).
export const flatNavItems: NavLeaf[] = navItems
  .flatMap((item) => item.children ?? [item])
  .filter((item, i, all) => all.findIndex((x) => x.path === item.path) === i);
