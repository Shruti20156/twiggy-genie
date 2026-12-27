import { ArrowRight, Sparkles, Utensils } from "lucide-react";
import { Link } from "react-router-dom";
import ChatBox from "../components/ChatBox";

function Home() {
  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            <Sparkles size={16} aria-hidden="true" />
            AI POWERED FOOD ASSISTANT
          </span>

          <h1>
            Your cravings,
            <br />
            <span>Our Intelligence.</span>
          </h1>

          <p>
            Discover delicious food, find restaurants, and order your favourite
            meals with Twiggy Genie.
          </p>

          <Link to="/restaurants" className="explore-btn">
            Explore Restaurants <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
            alt="A spread of prepared dishes"
          />
        </div>
      </section>

      <section className="genie-section" aria-labelledby="genie-heading">
        <div className="section-heading">
          <Utensils size={25} aria-hidden="true" />
          <h2 id="genie-heading">Meet Your Food Genie</h2>
        </div>

        <p className="section-description">
          Tell Genie what you are craving. It can recommend restaurants, suggest
          dishes and help you order.
        </p>

        <ChatBox />
      </section>
    </main>
  );
}

export default Home;