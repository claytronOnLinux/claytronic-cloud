// The invoice and signature stay in the fragment. No third-party scripts or analytics.
const publicKey = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEzTgtpBUT8wo6D7XMMOVBTASsmHcCsvmqoAoU0nqHgZ3Z9corZT4sXmJUNnST5JybJeS8alwSKqbJDsW7w95WTg';
const decode = value => Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const algorithm = { name: 'ECDSA', namedCurve: 'P-256' };
const link = document.querySelector('#checkout');
const help = document.querySelector('#instructions');
const approval = document.querySelector('#approved');
let generation = 0;
async function loadInvoice() {
  const current = ++generation;
  approval.hidden = true;
  link.removeAttribute('href');
  help.hidden = false;
  if (!location.hash) return;
  try {
    const match = /^#v1\.([A-Za-z0-9_-]{20,1600})\.([A-Za-z0-9_-]{86})$/.exec(location.hash);
    if (!match) throw Error();
    const bytes = decode(match[1]);
    const key = await crypto.subtle.importKey('spki', decode(publicKey), algorithm, false, ['verify']);
    const valid = await crypto.subtle.verify({name: 'ECDSA', hash: 'SHA-256'}, key, decode(match[2]), bytes);
    const invoice = new TextDecoder().decode(bytes);
    if (!valid || !/^https:\/\/(?:invoicing\.)?squareup\.com\/pay-invoice\/[A-Za-z0-9:_%-]{8,1000}$/.test(invoice)) throw Error();
    if (current !== generation) return;
    link.href = invoice;
    help.hidden = true;
    approval.hidden = false;
  } catch {
    if (current !== generation) return;
    document.querySelector('#heading').textContent = 'This link couldn’t be verified';
    document.querySelector('#details').textContent = 'Try the full original link in your email or text. If that doesn’t work, ask me for a fresh Square invoice.';
  }
}
window.addEventListener('hashchange', loadInvoice);
loadInvoice();
