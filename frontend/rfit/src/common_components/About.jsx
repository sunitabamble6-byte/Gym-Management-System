import React from "react";
import "./gym-pages.css";

const facilities = [
  { title: "Strength zone", text: "Racks, benches, dumbbells up to 50 kg and plate-loaded machines." },
  { title: "Cardio floor", text: "Treadmills, cross trainers, bikes and rowers." },
  { title: "Personal training", text: "Certified trainers set a workout plan for each assigned member." },
  { title: "Group classes", text: "Zumba, HIIT and yoga on a weekly schedule." },
  { title: "Locker rooms", text: "Clean lockers and showers for men and women." },
  { title: "Diet guidance", text: "Basic nutrition advice from your trainer." },
];

function About() {
  return (
    <div className="rfit-page">
      <section className="rfit-section">
        <div className="rfit-about-grid">
          <div>
            <h2>About Rfit</h2>
            <p>
              Rfit is a neighbourhood gym built for people who want results
              without the confusion. Every member is assigned a trainer who
              plans their workouts, tracks progress and adjusts the plan as
              they improve.
            </p>
            <p>
              Whether you are lifting for the first time or training for a
              goal, you get the equipment, the space and the guidance in one
              place.
            </p>
          </div>
          <img src="/images/gym-about.jpg" alt="Rfit gym floor" width="900" height="600"  />
        </div>
      </section>

      <section className="rfit-section" style={{ paddingTop: 0 }}>
        <h2>What you get</h2>
        <ul className="rfit-facilities">
          {facilities.map((f) => (
            <li key={f.title}>
              <strong>{f.title}</strong>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rfit-section" style={{ paddingTop: 0 }}>
        <div className="rfit-info">
          <div>
            <h3>Timings</h3>
            <p>Mon to Sat: 5:30 am to 10:30 pm</p>
            <p>Sunday: 7:00 am to 12:00 pm</p>
          </div>
          <div>
            <h3>Location</h3>
            <p>Thane, Maharashtra</p>
          </div>
          <div>
            <h3>Contact</h3>
            <p>+91 98765 43210</p>
            <p>info@rfit.com</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;