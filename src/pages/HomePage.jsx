import { Link } from 'react-router-dom';
import styles from './HomePage.module.css';

export default function HomePage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.copy}>
          <div className={styles.eyebrow}><span /> AQUARIUM PLANNING, WITH CLARITY</div>
          <h1>Build a little world<br />that <em>finds its balance.</em></h1>
          <p className={styles.intro}>Explore aquatic life, shape a thoughtful habitat, and understand how every choice affects the whole ecosystem.</p>
          <div className={styles.buttons}>
            <Link to="/species" className={styles.primary}>Explore species <span aria-hidden="true">→</span></Link>
            <Link to="/about" className={styles.secondary}>How it works</Link>
          </div>
          <div className={styles.note}><span className={styles.noteIcon}>✳</span><span>Start with the species. Let the ecosystem follow.</span></div>
        </div>
        <div className={styles.art} aria-label="Illustration of a planted aquarium" role="img">
          <div className={styles.orbit} />
          <div className={styles.sunlight} />
          <div className={styles.tank}>
            <div className={styles.waterline} />
            <div className={`${styles.plant} ${styles.plantOne}`}><i /><i /><i /><i /></div>
            <div className={`${styles.plant} ${styles.plantTwo}`}><i /><i /><i /></div>
            <div className={`${styles.stone} ${styles.stoneOne}`} /><div className={`${styles.stone} ${styles.stoneTwo}`} />
            <div className={`${styles.fish} ${styles.fishOne}`}><span /></div>
            <div className={`${styles.fish} ${styles.fishTwo}`}><span /></div>
            <div className={`${styles.bubble} ${styles.bubbleOne}`} /><div className={`${styles.bubble} ${styles.bubbleTwo}`} /><div className={`${styles.bubble} ${styles.bubbleThree}`} />
          </div>
          <div className={styles.caption}><span>01 / 04</span><span>Begin with a balanced habitat</span></div>
        </div>
      </section>
      <section className={styles.steps} aria-label="AquaBalance workflow">
        <p className={styles.sectionLabel}>A CLEARER WAY TO PLAN</p>
        <div className={styles.stepGrid}>
          <article><span>01</span><h2>Discover</h2><p>Learn what each species needs to thrive.</p></article>
          <article><span>02</span><h2>Compose</h2><p>Bring compatible life together in one habitat.</p></article>
          <article><span>03</span><h2>Understand</h2><p>See the ecosystem response and where to improve.</p></article>
        </div>
      </section>
    </div>
  );
}
