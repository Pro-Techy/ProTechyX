import { useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function EnquiryForm({ initialInterest = '' }) {
  const [message, setMessage] = useState('Your message opens in WhatsApp for you to send.');
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const enquiry = {
      full_name: String(values.get('name') || '').trim(),
      phone: String(values.get('phone') || '').trim(),
      email: String(values.get('email') || '').trim() || null,
      interest: String(values.get('interest') || 'General enquiry'),
      message: String(values.get('message') || '').trim(),
    };
    const text = `Hello Adura Music Consult, my name is ${enquiry.full_name}.\nPhone: ${enquiry.phone}\nEmail: ${enquiry.email || 'Not provided'}\nInterest: ${enquiry.interest}\n${enquiry.message}`;
    window.open(`https://wa.me/2349075756566?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    if (!supabase) {
      setMessage('WhatsApp opened. Online enquiry saving will be available after Supabase is configured.');
      return;
    }
    setMessage('WhatsApp opened. Saving your enquiry…');
    const { error } = await supabase.from('enquiries').insert(enquiry);
    setMessage(error ? 'WhatsApp opened. The online save failed; please send the WhatsApp message so AMC receives your enquiry.' : 'WhatsApp opened and your enquiry was saved for the AMC team.');
  }
  return <form className="contact-form" onSubmit={submit}>
    <input name="name" placeholder="Your name" aria-label="Your name" required />
    <input name="phone" placeholder="Phone / WhatsApp" aria-label="Phone or WhatsApp" required />
    <input type="email" name="email" placeholder="Email address" aria-label="Email address" />
    <select name="interest" defaultValue={initialInterest} aria-label="What are you interested in?">
      <option value="">I’m interested in…</option><option>Music lessons</option><option>Choir consulting</option><option>School or church partnership</option><option>Instrument or resource</option><option>Something else</option>
    </select>
    <textarea name="message" placeholder="Tell us a little more" aria-label="Message" />
    <button className="btn light" type="submit">Send enquiry on WhatsApp ↗</button>
    <span className="form-note" aria-live="polite">{message}</span>
  </form>;
}
