import React from "react";
import "../styles/About.css";

export default function AboutPage() {
    const paperUrl = "https://pubpeer.knowledgeintegrity.wiki/paper.html";

    return (
        <div className="about-page-container">
            <div className="blob b-light-1"></div>
            <div className="blob b-light-2"></div>
            <div className="blob b-light-3"></div>

            <div className="about-main-card">
                <header className="about-header">
                    <h1>Wikipedia & PubPeer: Which Citations Are Under Scrutiny?</h1>
                    <p className="subtitle">
                        An open science initiative to improve the reliability of scholarly citations on Wikipedia through crowdsourced metadata enrichment.
                    </p>
                </header>

                <hr className="divider" />

                <section className="about-section">
                    <h2>About the Project</h2>
                    <p>
                        Scientific integrity is a cornerstone of knowledge sharing. On platforms like Wikipedia, citations serve as the primary proof of verifiability. However, post-publication peer reviews on <strong>PubPeer</strong> frequently raise critical questions regarding methodology, figure anomalies, data validity, and ethics.
                    </p>
                    <p>
                        This project bridges the gap between post-publication discussions and public knowledge platforms by systematically analyzing PubPeer commentary connected to cited literature.
                    </p>
                </section>

                <section className="about-section highlight-box">
                    <h2>Why Your Annotations Matter</h2>
                    <p>
                        To effectively audit scientific references at scale, we train state-of-the-art <strong>Machine Learning models</strong>. However, automated classifiers require high-quality, human-validated training data.
                    </p>
                    <ul>
                        <li><strong>Dataset Refinement:</strong> Your categorization helps construct a benchmark dataset for comment taxonomy.</li>
                        <li><strong>Model Performance:</strong> Fine-grained labels directly improve the accuracy and precision of our automated models.</li>
                        <li><strong>Open Science Impact:</strong> Better classification algorithms allow us to automatically flag problematic references and improve reference quality across Wikipedia.</li>
                    </ul>
                </section>

                <section className="about-section privacy-box">
                    <h2>🔒 Data Privacy & Collection</h2>
                    <p>
                        We respect user privacy and adhere to minimal data collection principles. The only information recorded during your activity includes:
                    </p>
                    <ul>
                        <li><strong>Selected Classification:</strong> The category label (or custom label) assigned to a given comment.</li>
                        <li><strong>User Identifier:</strong> The nickname/username provided during login (used strictly to attribute annotations and track dataset contributions).</li>
                    </ul>
                    <p>
                        No personal tracking, browsing history, or sensitive identification data is stored.
                    </p>
                </section>

                <section className="about-section">
                    <h2>Research & Publication</h2>
                    <p>
                        This crowdsourcing platform directly supports our academic research presented at <strong>WikiWorkshop 2026</strong> and <strong>CS2ITALY</strong>.
                    </p>
                    <div className="paper-link-card">
                        <span className="paper-icon">📄</span>
                        <div className="paper-info">
                            <strong>Accepted Paper:</strong>
                            <p>Wikipedia & PubPeer: Which Citations Are Under Scrutiny?</p>
                        </div>
                        <a 
                            href={paperUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="paper-btn"
                        >
                            Read Paper Details
                        </a>
                    </div>
                </section>

                <footer className="about-footer">
                    <p>Thank you for contributing to open science and knowledge integrity!</p>
                </footer>
            </div>
        </div>
    );
}