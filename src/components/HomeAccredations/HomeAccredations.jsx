import { useEffect, useState, useRef } from "react";
import axios from "axios";
import config from "../../config";
import { getMediaUrl, hasMedia } from "../../utils/media.js";
import "./HomeAccredations.css";
export default function HomeAccredations() {
    const [data, setData] = useState(null);
    const sectionRef = useRef(null);

    useEffect(() => {
        const getData = async () => {
            try {
                const response = await axios.get(
                    `${config.BASE_URL}/api/home-accredations?populate=*`
                );
                setData(response.data.data?.[0]);
            }
            catch (error) {
                console.log(error);
            }
        };
        getData();
    }, []);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add("revealed");
                    observer.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [data]);

    if (!data || !data.Logos?.length)
        return null;
    const centerLogo = data.Logos[0];
    const orbitLogos = data.Logos.slice(1, 6);
    return (
        <section className="recognition-section" ref={sectionRef}>
            <div className="recognition-container">
                <div className="recognition-header">
                    <span>
                        OUR RECOGNITIONS
                    </span>
                    <h2>
                        {data.Tiltle}
                    </h2>
                    <p>
                        {data.descriptions}
                    </p>
                </div>
                <div className="recognition-layout">
                    <div className="orbit-system">
                        {/* connecting rings */}
                        <div className="orbit-circle outer-circle"></div>
                        <div className="orbit-circle inner-circle"></div>
                        {/* rotating layer */}
                        <div className="orbit-track">
                            {
                                orbitLogos.map((logo, index) => (
                                    <div
                                        key={logo.id}
                                        className={`orbit-item orbit-${index}`}
                                    >
                                        {hasMedia(logo) && (
                                            <div className="logo-card">
                                                <img
                                                    src={getMediaUrl(logo)}
                                                    alt={logo.alternativeText || ""}
                                                />
                                            </div>
                                        )}
                                    </div>
                                ))
                            }
                        </div>
                        {/* CENTER FIXED */}
                        <div className="center-accreditation">
                            <div className="center-shadow"></div>
                            {hasMedia(centerLogo) && (
                                <img
                                    src={getMediaUrl(centerLogo)}
                                    alt={centerLogo.alternativeText || ""}
                                />
                            )}
                            <h4>
                                Accredited
                            </h4>
                            <p>
                                Institution
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
