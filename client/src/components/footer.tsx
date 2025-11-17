export default function Footer() {
  return (
    <footer className="border-t py-4 px-6 text-center text-sm text-muted-foreground">
      <p>
        © {new Date().getFullYear()} Work Hours CRM.{" "}
        <a 
          href="https://t.me/Dumspiro44" 
          target="_blank" 
          rel="noopener noreferrer"
          className="hover:text-foreground transition-colors underline"
          data-testid="link-copyright"
        >
          Contact Developer
        </a>
      </p>
    </footer>
  );
}
