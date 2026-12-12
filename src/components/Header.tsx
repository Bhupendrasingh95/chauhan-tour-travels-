export default function Header() {
  return (
    <header>
      <div className="logo">
        <img src="/images/logo.png" alt="Chauhan Tour & Travels" />
        <span>Chauhan Tour &amp; Travels</span>
      </div>

      <nav>
        <a href="#home">Home</a>
        <a href="#services">Services</a>
        <a href="#cars">Cars</a>
        <a href="#gallery">Gallery</a>
        <a href="#booking">Booking</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}
