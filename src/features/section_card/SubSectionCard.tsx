import { Link } from "react-router-dom";
import type { HomePageSection } from "./types/section";
import "./ui/SubSectionCard.css";
import { resolveImageUrl, getSmartFallbackImage } from "../../shared/utils/imageUtils";

interface SubSectionCardProps {
    section: HomePageSection;
    className?: string;
}

export default function SubSectionCard({ section, className = "" }: SubSectionCardProps) {
    const initialSrc = resolveImageUrl(section.imageUrl, section.title);

    return (
        <Link 
            to={"/section/" + section.slug} 
            className={`subsection-card ${className} text-decoration-none`}
            title={section.title}
        >
            <div className="subsection-badge">Підгрупа</div>
            <div className="subsection-img-wrapper">
                <img 
                    src={initialSrc} 
                    alt={section.title} 
                    loading="lazy"
                    onError={(e) => {
                        e.currentTarget.src = getSmartFallbackImage(section.title);
                    }}
                />
            </div>
            <div className="subsection-info">
                <span className="subsection-title">{section.title}</span>
                <span className="subsection-arrow" aria-hidden="true">→</span>
            </div>
        </Link>
    );
}
