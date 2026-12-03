import styles from './GoogleSignInButton.module.css';

export function GoogleSignInButton({ onClick, disabled, pending }) {
  return (
    <button className={styles.button} type="button" onClick={onClick} disabled={disabled}>
      <svg aria-hidden="true" viewBox="0 0 48 48">
        <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4 6v5h6.5c3.8-3.5 6.1-8.7 6.1-14.7z" />
        <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.5-5c-1.8 1.2-4 2-7 2-5.4 0-10-3.6-11.6-8.5H5.7v5.2C9.1 39.5 16 44 24 44z" />
        <path fill="#FBBC05" d="M12.4 27.7a12 12 0 0 1 0-7.4v-5.2H5.7a20 20 0 0 0 0 17.8l6.7-5.2z" />
        <path fill="#EA4335" d="M24 11.8c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.8 29.5 4 24 4 16 4 9.1 8.5 5.7 15.1l6.7 5.2c1.6-4.9 6.2-8.5 11.6-8.5z" />
      </svg>
      {pending ? 'Connecting to Google…' : 'Continue with Google'}
    </button>
  );
}
