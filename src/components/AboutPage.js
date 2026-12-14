import React from "react";
import Rich from "../i18n/Rich";
import { useI18n } from "../i18n";
import "../styles/About.css";

export default function AboutPage() {
    const { t } = useI18n();
    const paperUrl = "https://pubpeer.knowledgeintegrity.wiki/paper.html";

    return (
        <div className="about-page-container">
            <div className="blob b-light-1"></div>
            <div className="blob b-light-2"></div>
            <div className="blob b-light-3"></div>

            <div className="about-main-card">
                <header className="about-header">
                    <h1>Wikipedia & PubPeer: Which Citations Are Under Scrutiny?</h1>
                    <p className="subtitle">{t("about.subtitle")}</p>
                </header>

                <hr className="divider" />

                <section className="about-section">
                    <h2>{t("about.project.title")}</h2>
                    <p><Rich k="about.project.p1" /></p>
                    <p><Rich k="about.project.p2" /></p>
                </section>

                <section className="about-section highlight-box">
                    <h2>{t("about.why.title")}</h2>
                    <p><Rich k="about.why.intro" /></p>
                    <ul>
                        <li><Rich k="about.why.li1" /></li>
                        <li><Rich k="about.why.li2" /></li>
                        <li><Rich k="about.why.li3" /></li>
                    </ul>
                </section>

                <section className="about-section privacy-box">
                    <h2>{t("about.privacy.title")}</h2>
                    <p>{t("about.privacy.intro")}</p>
                    <ul>
                        <li><Rich k="about.privacy.li1" /></li>
                        <li><Rich k="about.privacy.li2" /></li>
                    </ul>
                    <p>{t("about.privacy.outro")}</p>
                </section>

                <section className="about-section">
                    <h2>{t("about.research.title")}</h2>
                    <p><Rich k="about.research.p" /></p>
                    <div className="paper-link-card">
                        <span className="paper-icon">📄</span>
                        <div className="paper-info">
                            <strong>{t("about.research.accepted")}</strong>
                            <p>Wikipedia & PubPeer: Which Citations Are Under Scrutiny?</p>
                        </div>
                        <a 
                            href={paperUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="paper-btn"
                        >
                            {t("about.research.btn")}
                        </a>
                    </div>
                </section>

                <footer className="about-footer">
                    <p>{t("about.footer")}</p>
                </footer>
            </div>
        </div>
    );
}