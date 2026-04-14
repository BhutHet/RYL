import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-col">
          <h4>Ride Your Legacy</h4>
          <p>Premium bike showcase, clear specs and rider support for enthusiasts across India.</p>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/bikes">Bikes</Link></li>
            <li><Link to="/booking">Booking</Link></li>
            <li><Link to="/profile">Profile</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <p>Email: support@rideyourlegacy.com</p>
          <p>Phone: +91 12345 67890</p>
          <p>Address: MG Road, Bangalore, India</p>
        </div>

        <div className="footer-col">
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="https://www.facebook.com" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.twitter.com" target="_blank" rel="noreferrer">Twitter</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Ride Your Legacy. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
