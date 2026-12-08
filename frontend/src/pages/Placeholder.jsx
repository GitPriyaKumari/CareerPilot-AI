import { Sparkles } from "lucide-react";

function Placeholder({ title, description }) {
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <p className="welcome-text">CAREERPILOT AI WORKSPACE</p>
          <h1>{title}</h1>
          <p className="subtitle">{description}</p>
        </div>
      </div>

      <div className="progress-card">
        <div className="empty-progress">
          <Sparkles size={36} />
          <h4>Coming soon!</h4>
          <p>We're building this feature. Stay tuned.</p>
        </div>
      </div>
    </div>
  );
}

export default Placeholder;