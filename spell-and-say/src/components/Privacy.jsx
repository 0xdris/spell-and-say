// Privacy notice in plain language. Shown from the guardian area and before a pupil is added.
// Review: have a lawyer check this against Nigeria's Data Protection Act 2023 before
// anyone outside the family uses the app. Replace the contact email before release.
export default function Privacy({ onBack }) {
  return (
    <div className="card privacy">
      <h2>Privacy notice</h2>
      <p>Spell &amp; Say helps children practise spelling and pronunciation. Here is what we keep and why.</p>

      <h3>What we keep</h3>
      <ul>
        <li>The pupil's name, age, class, animal picture and PIN. The PIN is stored as a scrambled code, not as typed.</li>
        <li>Practice results: which words were right or wrong, streaks and stars.</li>
        <li>The guardian's PIN, and the date the guardian agreed to this notice.</li>
      </ul>

      <h3>Voice</h3>
      <p>The microphone is used only in pronunciation practice, and only when the browser gives permission. A recording stays on the device, is never uploaded, and is discarded when the child moves on.</p>

      <h3>What we don't collect</h3>
      <p>We don't ask for a school name, address, phone number or location. We don't show adverts.</p>

      <h3>Your choices</h3>
      <p>A guardian can see progress, change a pupil's details, reset a PIN, or remove a pupil and all their progress at any time.</p>

      <h3>Contact</h3>
      <p>Questions: <a href="mailto:REPLACE-WITH-CONTACT-EMAIL">REPLACE-WITH-CONTACT-EMAIL</a></p>

      <button className="secondary wide" onClick={onBack}>Back</button>
    </div>
  );
}
