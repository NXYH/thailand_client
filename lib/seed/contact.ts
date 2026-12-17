import type { Contact } from "../types.ts"

const privacy = `<h2>What we collect</h2>
<p>When you send an enquiry, we collect your name, mobile number, email, travel dates and the number of people travelling. We use this only to reply and to plan your trip.</p>
<h2>Who sees it</h2>
<p>Your details go to our own team and to the hotels, drivers and guides who need them to look after you. We never sell your details or use them for other companies.</p>
<h2>How long we keep it</h2>
<p>We keep enquiries for 2 years so we can help if you write back. Ask us to delete your details at any time and we will do it within 7 days.</p>
<h2>Contact us</h2>
<p>For anything about your data, write to us from the email on the Contact page.</p>`

const terms = `<h2>Bookings</h2>
<p>A booking is confirmed when we receive the booking payment and send you a written confirmation. Prices are per person in Indian rupees unless the page says otherwise.</p>
<h2>Prices and taxes</h2>
<p>Packages carry 5% GST and 2% TCS, which we show in your quote. Day tour prices include all fees listed under inclusions.</p>
<h2>Changes by you</h2>
<p>You can change travel dates once, free of charge, up to 15 days before travel, subject to availability. Later changes may carry a fee from our suppliers.</p>
<h2>Changes by us</h2>
<p>Weather, sea conditions or park closures can change a tour. If we have to, we move it to another day or offer a similar tour. If that is not possible, we refund what you have paid for that tour.</p>
<h2>Your responsibility</h2>
<p>You are responsible for a valid passport, visa and travel insurance. Please arrive at your pickup point on time, as boats and entry slots cannot wait.</p>`

const cancellation = `<h2>Payment schedule</h2>
<p>Packages: 70% at booking, which confirms your spot, and the 30% balance 15 days before travel. Day tours: full payment at booking or on pickup, as agreed with you.</p>
<h2>If you cancel a package</h2>
<ul>
<li>More than 30 days before travel: 10% of the package price is kept.</li>
<li>15 to 30 days before travel: 50% of the package price is kept.</li>
<li>Less than 15 days before travel: no refund.</li>
</ul>
<h2>If you cancel a day tour</h2>
<p>Free up to 48 hours before pickup. Within 48 hours, 50% is kept. No refund for no-shows.</p>
<h2>If we cancel</h2>
<p>If we cancel for weather or safety, you can move to another date or take a full refund for that tour. Refunds are returned by the same method within 10 working days.</p>`

export const seedContact: Contact = {
  name: "Indiago",
  tagline: "Thailand day tours, holidays and private cars for Indian travellers",
  about: "We plan Thailand trips for Indian travellers. Book a day tour with hotel pickup, a holiday package with hotels and transfers included, or a private car with driver for as long as you need. Tell us who is coming and we sort out the rest, priced in rupees.",
  address: "Phuket, Thailand", phone: "+66 81 234 5678", email: "hello@example.com",
  hours: "9:00 AM to 8:00 PM Thailand time, every day",
  whatsapp: { tours: "+66 81 234 5678", packages: "+66 81 234 5678", fleet: "+66 81 234 5678" },
  socials: { instagram: "https://instagram.com/", facebook: "https://facebook.com/", youtube: "https://youtube.com/" },
  tatLicence: "", gstPercent: 5,
  stats: { travellers: null, rating: null, years: null },
  listings: [
    { name: "Google Maps", rating: 4.8, url: "", sample: true },
    { name: "Tripadvisor", rating: 4.7, url: "", sample: true },
    { name: "Trustpilot", rating: 4.6, url: "", sample: true },
    { name: "Agoda", rating: 4.5, url: "", sample: true },
  ],
  policies: { privacy, terms, cancellation },
}
