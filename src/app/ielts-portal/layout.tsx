import type { Metadata } from "next";
import "./ielts-portal.css";

export const metadata: Metadata = {
  title: "IELTS Academy BUBT | Official Computer-Delivered Examination Portal",
  description:
    "Official Computer-Delivered IELTS Mock Test Portal of BUBT TAFE. Full Listening, Reading, Writing & Speaking simulator with Cambridge scoring and Official TRF certification.",
};

export default function IELTSPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="ielts-portal-root selection:bg-[#D4614B]/20 selection:text-[#D4614B]">
      {children}
    </div>
  );
}

