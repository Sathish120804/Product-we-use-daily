import type { ToolFaq } from "@/types/tool";

export const GENERAL_FAQS: ToolFaq[] = [
  {
    question: "Are my PDF files uploaded to a server?",
    answer:
      "No. All 55 PDF tools in Product We Use Daily run directly inside your browser using JavaScript, Canvas, and WebAssembly. Your files never leave your device and are never stored on any server.",
  },
  {
    question: "Do I need to create an account or sign in?",
    answer:
      "Never. Every tool works immediately with zero sign-up, zero login, and zero usage paywalls.",
  },
  {
    question: "Is there a file size limit?",
    answer:
      "Because files are processed locally in your browser's memory, performance depends on your device RAM. Most documents up to 100 MB process smoothly, and we warn you before processing unusually large files.",
  },
  {
    question: "Can I use Product We Use Daily on my phone or tablet?",
    answer:
      "Yes. All interfaces, upload dropzones, page controls, and downloads are responsive and tested across desktop, tablet, and mobile browsers.",
  },
];
