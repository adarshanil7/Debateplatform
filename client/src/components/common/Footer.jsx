// client/src/components/common/Footer.jsx
const Footer = () => {
  return (
    <footer className="footer">
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: '0 var(--space-4)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-2)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          marginBottom: 'var(--space-2)'
        }}>
          <span style={{ fontSize: '1.5rem' }}>🎯</span>
          <span style={{ 
            fontFamily: 'var(--font-family-heading)',
            fontWeight: 700,
            fontSize: 'var(--text-lg)'
          }}>
            Debato
          </span>
        </div>
        <p style={{ 
          margin: 0,
          fontSize: 'var(--text-sm)',
          opacity: 0.8
        }}>
          © {new Date().getFullYear()} Debato. Empowering voices, enhancing skills.
        </p>
        <div style={{
          display: 'flex',
          gap: 'var(--space-4)',
          fontSize: 'var(--text-xs)',
          opacity: 0.7
        }}>
          <span>Privacy Policy</span>
          <span>•</span>
          <span>Terms of Service</span>
          <span>•</span>
          <span>Contact Us</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
