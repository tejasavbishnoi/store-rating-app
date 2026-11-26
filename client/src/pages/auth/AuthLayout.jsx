import { Brand } from '../../components/Layout';
import Awning from '../../components/Awning';
import StarRating from '../../components/StarRating';

const PREVIEW = [
  { stars: 5, share: 25 },
  { stars: 4, share: 50 },
  { stars: 3, share: 25 },
  { stars: 2, share: 0 },
  { stars: 1, share: 0 },
];

/** Split-screen shell shared by Login and Signup. */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth">
      <aside className="auth__aside">
        <div className="auth__awning" aria-hidden="true" />
        <Brand light />

        <div className="auth__pitch">
          <h2>Rate the shops you actually visit.</h2>
          <p>Give any store on the platform 1 to 5 stars, change your mind later, and see how everyone else rated it.</p>

          <div className="preview" aria-hidden="true">
            <Awning id={1} name="Mehta Fresh" size="sm" />
            <div className="preview__body">
              <div className="preview__head">
                <div>
                  <p className="preview__name">Mehta Fresh Organic Grocers</p>
                  <p className="preview__addr">FC Road, Shivajinagar, Pune</p>
                </div>
                <div className="preview__score">
                  4.0
                  <StarRating value={4} size={12} />
                </div>
              </div>
              <ul className="preview__bars">
                {PREVIEW.map((row) => (
                  <li key={row.stars}>
                    <span>{row.stars}</span>
                    <div className="bar">
                      <div className="bar__fill bar__fill--amber" style={{ width: `${row.share}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <p className="auth__foot">One login for shoppers, store owners and admins.</p>
      </aside>

      <section className="auth__main">
        <div className="auth__card">
          <h1>{title}</h1>
          <p className="auth__sub">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
