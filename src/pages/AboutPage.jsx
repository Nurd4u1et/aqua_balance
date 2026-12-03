import styles from './InfoPage.module.css';

export default function AboutPage() {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>THE IDEA</p>
      <h1>Aquariums are small ecosystems.<br /><em>Good choices add up.</em></h1>
      <p className={styles.lead}>AquaBalance is a planning tool for people who want to understand the needs of aquatic species before they share a home.</p>
      <div className={styles.grid}>
        <article><span>01 / Explore</span><h2>Start with reliable details</h2><p>Browse species and compare practical care requirements like temperature, water type, and minimum habitat size.</p></article>
        <article><span>02 / Plan</span><h2>Think about the whole tank</h2><p>Build a habitat around the relationships between its inhabitants, not just a list of individual species.</p></article>
        <article><span>03 / Learn</span><h2>Improve with feedback</h2><p>Use the project’s ecosystem analysis to spot areas that could make your aquarium healthier and more compatible.</p></article>
      </div>
      <p className={styles.note}>AquaBalance is an individual university project about aquarium planning and ecosystem simulation.</p>
    </section>
  );
}
