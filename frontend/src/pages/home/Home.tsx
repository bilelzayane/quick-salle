import { Link } from 'react-router-dom'
import { MeetingTableIcon } from '../../components/common/Icons'
import { CheckCircleIcon, CalendarIcon, BuildingIcon, UsersIcon } from '../../components/common/Icons'
import './Home.css'

export default function Home() {
  return (
    <div className="home-container">
      <header className="home-header">
        <div className="home-nav">
          <div className="home-logo">
            <MeetingTableIcon size={32} color="#667eea" />
            <span>QuickSalle</span>
          </div>
          <nav className="home-nav-links">
            <Link to="/login" className="nav-link">Connexion</Link>
            <Link to="/register" className="nav-link nav-link-primary">S'inscrire</Link>
          </nav>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-logo">
            <MeetingTableIcon size={80} color="#667eea" />
          </div>
          <h1 className="hero-title">QuickSalle</h1>
          <p className="hero-subtitle">Réservez vos salles de réunion en quelques clics</p>
          <p className="hero-description">
            La solution simple et efficace pour gérer et réserver vos espaces de travail,
            salles de conférence et équipements professionnels.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn-primary">Commencer maintenant</Link>
            <Link to="/login" className="btn-secondary">Se connecter</Link>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Pourquoi choisir QuickSalle ?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <CalendarIcon size={40} color="#667eea" />
              </div>
              <h3>Réservation en temps réel</h3>
              <p>
                Consultez la disponibilité des salles en temps réel et réservez
                instantanément le créneau qui vous convient.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <BuildingIcon size={40} color="#667eea" />
              </div>
              <h3>Gestion complète</h3>
              <p>
                Gérant tous vos espaces, équipements et types de salles depuis
                une interface intuitive et centralisée.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <CheckCircleIcon size={40} color="#667eea" />
              </div>
              <h3>Confirmation rapide</h3>
              <p>
                Les réservations sont traitées rapidement avec un système de
                confirmation automatique pour les administrateurs.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <UsersIcon size={40} color="#667eea" />
              </div>
              <h3>Multi-utilisateurs</h3>
              <p>
                Système de gestion des utilisateurs avec rôles administrateur
                et client pour une organisation optimale.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="how-it-works-section">
        <div className="container">
          <h2 className="section-title">Comment ça marche ?</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Créez votre compte</h3>
              <p>Inscrivez-vous gratuitement en quelques secondes</p>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Parcourez les salles</h3>
              <p>Consultez les salles disponibles avec leurs équipements et tarifs</p>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Réservez en un clic</h3>
              <p>Sélectionnez votre créneau horaire et confirmez votre réservation</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <h2>Prêt à commencer ?</h2>
          <p>Rejoignez QuickSalle dès aujourd'hui et simplifiez la gestion de vos réservations</p>
          <Link to="/register" className="btn-primary btn-large">Créer un compte gratuit</Link>
        </div>
      </section>

      <footer className="home-footer">
        <div className="container">
          <p>&copy; 2025 QuickSalle. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  )
}
