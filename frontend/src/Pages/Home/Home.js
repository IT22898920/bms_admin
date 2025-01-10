import React from "react";
import ProfessionalImage from "../../img/istockphoto-1916729901-1024x1024.jpg";
import MeetingImage from "../../img/pexels-cowomen-1058097-2041393.jpg";
import VisaImage from "../../img/pexels-cytonn-955395.jpg";
import TaxImage from "../../img/pexels-divinetechygirl-1181425.jpg";
import LicensingImage from "../../img/pexels-divinetechygirl-1181425.jpg";
import PayrollImage from "../../img/pexels-divinetechygirl-1181563.jpg";
import LOGO from "../../img/ll.png";
import BackgroundImage from "../../img/pexels-divinetechygirl-1181224.jpg";
import { Link } from "react-router-dom";

import "./Home.css";

const Home = () => {
  return (
    <div className="landing-page">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <img src={LOGO} alt="NEWCOM Logo" />
        </div>
        <nav>
          <ul className="nav-links">
            <li>About</li>
            <li>Contact</li>
            <li>Services</li>
            <li>
              <Link to="/login">Login</Link>
            </li>
            <li>
              <Link to="/register">Register</Link>
            </li>
          </ul>
        </nav>
        <button className="enquire-btn">Enquire Now</button>
      </header>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Professional Business Services to Help You Thrive</h1>
          <p>
            From visa processing to tax consultations, we handle the
            complexities so you can focus on growth.
          </p>
          <button className="btn-primary">Explore Services</button>
        </div>
        <div className="hero-images">
          <div className="image-wrapper">
            <img src={ProfessionalImage} alt="Professional Woman" />
          </div>
          <div className="image-wrapper1">
            <img src={MeetingImage} alt="Business Meeting" />
          </div>
        </div>
      </section>
      {/* About Us Section */}
      <section className="about-us">
        <div className="about-image">
          <img src={TaxImage} alt="About Us" />
        </div>
        <div className="about-content">
          <h2>About Us</h2>
          <p>
            We are a professional business service provider specializing in visa
            processing, tax consultations, business licensing, payroll
            management, and compliance services. With years of experience and a
            client-centric approach, we ensure seamless solutions tailored to
            your needs.
          </p>
          <button className="btn-primary">Contact Us</button>
        </div>
      </section>
      {/* Our Services Section */}(
      <section className="services">
        <h2>Our Services</h2>
        <div className="service-cards">
          <div className="service-card">
            <div className="service-image">
              <img src={VisaImage} alt="Visa Processing" />
              <div className="play-icon">▶</div>
            </div>
            <h3>Visa Processing</h3>
            <p>
              We simplify visa applications for businesses and individuals,
              ensuring compliance and timely approvals.
            </p>
          </div>
          <div className="service-card">
            <div className="service-image">
              <img src={TaxImage} alt="Tax Consultation" />
              <div className="play-icon">▶</div>
            </div>
            <h3>Tax Consultation</h3>
            <p>
              Navigate tax regulations with ease. We offer comprehensive tax
              advice and filing services to keep you compliant.
            </p>
          </div>
          <div className="service-card">
            <div className="service-image">
              <img src={LicensingImage} alt="Business Licensing" />
              <div className="play-icon">▶</div>
            </div>
            <h3>Business Licensing</h3>
            <p>
              Whether you're starting a new business or renewing an existing
              license, our team is here to help.
            </p>
          </div>
          <div className="service-card">
            <div className="service-image">
              <img src={PayrollImage} alt="Payroll Services" />
              <div className="play-icon">▶</div>
            </div>
            <h3>Payroll Services</h3>
            <p>
              Outsource your payroll for accuracy and compliance with regulatory
              requirements.
            </p>
          </div>
        </div>
      </section>
      {/* How It Works Section */}
      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps-container">
          <div className="step-card">
            <h3>01</h3>
            <h4>Explore Our Services</h4>
            <p>
              Browse through our range of services to find the right solution
              for your business.
            </p>
          </div>
          <div className="step-card">
            <h3>02</h3>
            <h4>Submit Your Inquiry</h4>
            <p>Use our inquiry form to share your requirements with us.</p>
          </div>
          <div className="step-card">
            <h3>03</h3>
            <h4>Get Personalized Support</h4>
            <p>Our experts will guide you through the process step-by-step.</p>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="footer-section">
        {/* Connect Section */}
        <div
          className="footer-connect"
          style={{ backgroundImage: `url(${BackgroundImage})` }}
        >
          <div className="footer-content">
            <h3>Have Questions? Let’s Connect!</h3>
            <button className="btn-primary">Contact Us</button>
          </div>
        </div>

        {/* Footer Info Section */}
        <div className="footer-info">
          <div className="footer-logo">
            <img src={LOGO} alt="NEWCOM Logo" />
            <p>
              We are a professional business service provider specializing in
              visa processing, tax consultations, business licensing, payroll
              management, and compliance services.
            </p>
          </div>
          <div className="footer-contact">
            <h4>Contact Us</h4>
            <p>Address: Office XYZ, Downtown, City, Country</p>
            <p>Phone: +1 234 567 890</p>
            <p>Email: info@gmail.com</p>
          </div>
          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li>About</li>
              <li>Services</li>
              <li>Contact</li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>© 2024 NEWCOM. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
