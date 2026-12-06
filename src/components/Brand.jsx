import { ChartNoAxesColumnIncreasing } from "lucide-react";

export default function Brand() {
    return (
        <div className="brand" aria-label="FinTrack">
            <span className="brand-mark"><ChartNoAxesColumnIncreasing size={20} aria-hidden="true" /></span>
            <span>FinTrack<span className="brand-dot">.</span></span>
        </div>
    );
}
