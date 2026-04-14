import React from 'react';
import { Link } from 'react-router-dom';
import BikeCard from '../component/BikeCard';
import { bikes } from '../data/Bikes';
import '../styles/Home.css';

const Home = () => {
  const topBikes = bikes.slice(0, 6);

  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Ride Your Legacy</h1>
          <p>Discover premium bikes, book quickly, and experience the thrill of every ride.</p>
          <div className="hero-actions">
            <Link to="/bikes" className="btn btn-primary">Browse All Bikes</Link>
            <Link to="/booking" className="btn btn-secondary">Book a Ride</Link>
          </div>
        </div>
      </section>

      <section className="features-section">
        <h2>Why Choose Us</h2>
        <div className="features-grid">
          <article className="feature-card">
            <h3>Wide Selection</h3>
            <p>From superbikes to adventure machines, our fleet is ready for every rider.</p>
          </article>
          <article className="feature-card">
            <h3>Easy Booking</h3>
            <p>Simple booking process and secure checkout in just a few clicks.</p>
          </article>
          <article className="feature-card">
            <h3>Trusted Support</h3>
            <p>24/7 customer support and dedicated ride assistants for smooth trips.</p>
          </article>
        </div>
      </section>

      <section className="bikes-section">
        <div className="section-header">
          <h2>Featured Bikes</h2>
          <Link to="/bikes" className="btn view-all">View All Bikes</Link>
        </div>
        <div className="bikes-grid">
          {topBikes.map((bike) => (
            <BikeCard key={bike.id} bike={bike} />
          ))}
        </div>
      </section>

      <section className="info-section">
        <h2>Start Your Journey</h2>
        <div className="info-content">
          <article>
            <h3>Fully Inspected</h3>
            <p>All bikes are professionally serviced before every rental to guarantee top performance.</p>
          </article>
          <article>
            <h3>Flexible Plans</h3>
            <p>Hourly, daily, or long-term packages with transparent pricing and no hidden fees.</p>
          </article>
          <article>
            <h3>Safe Rides</h3>
            <p>Insurance and roadside assistance are available for your peace of mind.</p>
          </article>
        </div>
      </section>
    </main>
  );
};

export default Home;
