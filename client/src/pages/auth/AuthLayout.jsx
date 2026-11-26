import { Brand } from '../../components/Layout';
import StarRating from '../../components/StarRating';

/** Split-screen shell shared by Login and Signup. */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth">
      <aside className="auth__aside">
        <Brand />
        <div className="auth__pitch">
          <StarRating value={4.5} size={22} />
          <h2>Honest ratings for the stores around you.</h2>
          <p>Rate stores from 1 to 5, see what others think, and help owners understand their customers.</p>
        </div>
        <p className="auth__foot">Admins · Store owners · Shoppers — one login.</p>
      </aside>
      <section className="auth__main">
        <div className="auth__card">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
