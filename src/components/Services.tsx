import React from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { Scissors, Sparkles } from 'lucide-react';

interface ServicesProps {
  lang: Language;
}

export const Services: React.FC<ServicesProps> = ({ lang }) => {
  const t = translations[lang];

  const menServices = [
    t.men1, t.men2, t.men3, t.men4, t.men5, t.men6, t.men7, t.men8
  ];

  const womenServices = [
    t.women1, t.women2, t.women3, t.women4, t.women5,
    t.women11, t.women12, t.women13, t.women6, t.women7,
    t.women8, t.women9, t.women14, t.women10, t.women15, t.women16
  ];

  return (
    <section id="services">
      <div className="section-head reveal active">
        <div className="tag">Services</div>
        <h2>{t.servicesTitle}</h2>
        <p>{t.servicesText}</p>
      </div>

      <div className="service-categories">
        {/* Men's Care Section with Barbering Spotlight */}
        <div className="category-card men-category reveal active" data-depth="left">
          <div className="category-header">
            <h3>{t.menCare}</h3>
          </div>

          <div className="service-list">
            {menServices.map((service, index) => (
              <div key={index} className="service-item">
                {service}
              </div>
            ))}
          </div>

          {/* Barber Spotlight with Nikos Image - Positioned under the services list */}
          <div className="barber-spotlight-card" data-depth="layers">
            <div className="spotlight-image-wrapper">
              <div className="layer-back" />
              <img
                className="layer-front"
                src="/images/layers/nikos.webp"
                width={700}
                height={1050}
                alt="Νίκος - Barbering &amp; Styling"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="spotlight-text">
              <h4>{t.barberSpotlightTitle}</h4>
              <p>{t.barberSpotlightText}</p>
            </div>
          </div>
        </div>

        {/* Women's Care Section */}
        <div className="category-card women-category reveal active" data-depth="right">
          <div className="category-header">
            <h3>{t.womenCare}</h3>
          </div>
          <div className="service-list">
            {womenServices.map((service, index) => (
              <div key={index} className="service-item">
                {service}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
