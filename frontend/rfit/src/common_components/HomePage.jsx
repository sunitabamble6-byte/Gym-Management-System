import React from "react";
import { Link } from "react-router-dom";
import "./gym-pages.css";

const gallery = [
  { src: "/images/gym-weights.jpg", alt: "Free weights area", className: "wide", pos: "center 55%" },
  { src: "/images/gym-cardio.jpg", alt: "Cardio machines", pos: "center top" },
  { src: "/images/gym-trainer.jpg", alt: "Trainer coaching a member", className: "tall", pos: "center top" },
  { src: "/images/gym-class.jpg", alt: "Group workout class", pos: "center 35%" },
  { src: "/images/gym-squat.jpg", alt: "Squat racks", className: "wide", pos: "center 25%" },
];
export default function HomePage() {
  return (
    <div className="rfit-page">
      <section className="rfit-hero">
        <div className="rfit-hero-inner">
          <h1>Strength, cardio and coaching under one roof.</h1>
          <p>
            Train with certified trainers who build a workout plan around you.
            Pick a membership and start this week.
          </p>
          <Link to="/memberships" className="rfit-btn">
            See memberships
          </Link>
        </div>
      </section>

      <section className="rfit-section">
        <h2>Inside Rfit</h2>
        <div className="rfit-gallery">
          {gallery.map((img) => (
             <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              className={img.className || ""}
              style={{ objectPosition: img.pos }}
              loading="lazy"
           />
           
          ))}
        </div>
      </section>
    </div>
  );
}