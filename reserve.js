/* HomeKitchen.ca — online reservation, work order, Interac e-Transfer deposit, receipts */
(function () {
  const HKB = { name: 'HomeKitchen.ca', email: 'info@homekitchen.ca', etr: 'info@homekitchen.ca', phone: '819-979-3999', wa: '18199793999', web: 'homekitchen.ca', area: 'Ottawa – Gatineau' };
  const $ = s => document.querySelector(s);
  const T = (en, fr) => (typeof t === 'function' ? t(en, fr) : en);
  const money = n => '$' + Math.round(n).toLocaleString('en-CA');
  const b64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, '');
  const unb64 = s => JSON.parse(decodeURIComponent(escape(atob(s))));
  const esc2 = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const today = () => new Date();
  const dstr = d => d.toLocaleDateString(typeof FR !== 'undefined' && FR ? 'fr-CA' : 'en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x };
  const newWO = () => { const d = today(); return 'HK-' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000) };

  const STATUS = [['Reserved', 'Réservé'], ['Deposit received', 'Dépôt reçu'], ['In-home measure', 'Mesure à domicile'], ['Final design & contract', 'Design final et contrat'], ['Production', 'Fabrication'], ['Installation', 'Installation'], ['Done — enjoy!', 'Terminé — profitez-en !']];

  /* ---------- styles ---------- */
  const css = `
  .rv-ov{position:fixed;inset:0;z-index:9999;background:rgba(8,14,26,.72);backdrop-filter:blur(6px);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:28px 12px}
  .rv{background:#fff;color:#0C182A;width:min(760px,100%);border-radius:22px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);overflow:hidden;font-family:Inter,system-ui,sans-serif}
  .rv-hd{background:#0C182A;color:#fff;padding:20px 24px;display:flex;align-items:center;gap:14px}
  .rv-hd h3{margin:0;font:700 22px Fraunces,Georgia,serif;flex:1}.rv-hd button{background:rgba(255,255,255,.12);border:0;color:#fff;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer}
  .rv-steps{display:flex;gap:6px;padding:14px 24px 0}.rv-steps i{flex:1;height:6px;border-radius:9px;background:#eee6da}.rv-steps i.on{background:#F5A33A}
  .rv-bd{padding:20px 24px 24px}.rv-bd h4{margin:0 0 6px;font:700 19px Fraunces,Georgia,serif}.rv-bd p.s{margin:0 0 16px;color:#5b6578;font-size:14.5px}
  .rv-g{display:grid;grid-template-columns:1fr 1fr;gap:12px}.rv-g .f{grid-column:1/-1}
  .rv label{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:600;color:#3a4458}
  .rv input,.rv select,.rv textarea{font:500 15px Inter,sans-serif;padding:11px 12px;border:1.5px solid #e2d9cb;border-radius:11px;background:#fffdf9;color:#0C182A}
  .rv input:focus,.rv select:focus,.rv textarea:focus{outline:2px solid #F5A33A;border-color:#F5A33A}
  .rv-ft{display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:20px;flex-wrap:wrap}
  .rv-b{min-height:48px;padding:0 22px;border-radius:999px;border:0;font:700 15px Inter,sans-serif;cursor:pointer}
  .rv-b.g{background:#F5A33A;color:#0C182A;box-shadow:0 10px 26px -10px rgba(245,163,58,.9)}.rv-b.o{background:#fff;color:#0C182A;box-shadow:inset 0 0 0 2px #0C182A}.rv-b.n{background:#0C182A;color:#fff}
  .rv-sum{background:#FCF6EE;border-radius:14px;padding:14px 16px;font-size:13.5px;max-height:220px;overflow:auto}.rv-sum div{display:flex;gap:10px;padding:4px 0;border-bottom:1px dashed #eadfce}.rv-sum b{min-width:130px;color:#3a4458}
  .rv-est{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#0C182A;color:#fff;border-radius:14px;padding:14px 18px;margin:14px 0}.rv-est big{font:800 24px Inter;color:#F5A33A}
  .rv-lock{display:flex;gap:10px;align-items:center;background:#fff4e2;border:1.5px solid #F5A33A;border-radius:12px;padding:10px 14px;font-size:14px;margin-bottom:12px}
  .rv-opt{display:flex;gap:12px;align-items:flex-start;border:1.5px solid #e2d9cb;border-radius:14px;padding:13px 14px;cursor:pointer;margin-bottom:9px}.rv-opt.on{border-color:#F5A33A;background:#fff8ec}
  .rv-opt input{margin-top:3px;accent-color:#F5A33A}.rv-opt b{display:block;font-size:15px}.rv-opt span{font-size:13px;color:#5b6578}.rv-opt em{margin-left:auto;font-style:normal;font:800 18px Inter;color:#0C182A;white-space:nowrap}
  .rv-terms{font-size:13px;color:#3a4458;background:#f7f4ef;border-radius:12px;padding:12px 16px;max-height:200px;overflow:auto}.rv-terms li{margin:4px 0}
  .rv-sig{font:italic 600 26px 'Brush Script MT',cursive;color:#0C182A}
  .rv-pay{border:2px dashed #F5A33A;border-radius:16px;padding:16px}.rv-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #f0e8db;font-size:14.5px}
  .rv-row code{font:700 15px ui-monospace,Menlo,monospace;background:#0C182A;color:#F5A33A;padding:5px 9px;border-radius:8px}.rv-cp{border:0;background:#eee6da;border-radius:8px;padding:6px 10px;font:600 12px Inter;cursor:pointer}
  .rv-ok{text-align:center;padding:10px 0}.rv-ok .ck{width:74px;height:74px;border-radius:50%;background:#e6f7ec;color:#1f9d55;font-size:40px;display:grid;place-items:center;margin:0 auto 12px}
  .rv-track{display:flex;gap:4px;margin:16px 0;flex-wrap:wrap}.rv-track div{flex:1;min-width:84px;text-align:center;font-size:11.5px;color:#8a93a5}.rv-track div i{display:block;height:8px;border-radius:9px;background:#eee6da;margin-bottom:6px}.rv-track div.on{color:#0C182A;font-weight:700}.rv-track div.on i{background:#F5A33A}
  .rv-msg{font-size:13.5px;padding:10px 12px;border-radius:10px;margin-top:10px;display:none}.rv-msg.show{display:block}.rv-msg.err{background:#fdecec;color:#8a1c1c}.rv-msg.okk{background:#e6f7ec;color:#16653a}
  .hk-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.hk-cta .rv-b{flex:1;min-width:220px}
  .rv input[type=checkbox],.rv input[type=radio]{width:18px!important;height:18px;min-width:18px;flex:none;padding:0;margin:2px 0 0}.rv-opt input[type=radio]{display:none}
  @media(max-width:600px){.rv-g{grid-template-columns:1fr}.rv-est{flex-direction:column;align-items:flex-start}}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- state ---------- */
  let R = null; // reservation in progress
  function estimate() {
    const p = price(); const disc = p.pct;
    const lo = p.lo * (1 - disc), hi = p.hi * (1 - disc), mid = (lo + hi) / 2;
    return { lo, hi, mid, pct: disc };
  }
  function depositOptions(e) {
    const ten = Math.round(e.mid * 0.10 / 10) * 10;
    return [
      { id: 'wo10', amt: ten, n: T('Work-order deposit (10%)', 'Dépôt de bon de travail (10 %)'), d: T('Locks your price, books your free in-home measure and reserves your installation date. 100% credited to your kitchen.', 'Bloque votre prix, réserve la mesure gratuite et votre date d’installation. 100 % crédité à votre cuisine.') },
    ];
  }
  function designLines() { try { return summary().map(r => [r[0], r[1]]) } catch (e) { return [] } }
  function designLink() { try { return link() } catch (e) { return location.href } }

  /* ---------- modal ---------- */
  function open(stepFn) {
    close(); const ov = document.createElement('div'); ov.className = 'rv-ov'; ov.id = 'rvov';
    ov.innerHTML = `<div class="rv" role="dialog" aria-modal="true"><div class="rv-hd"><span style="background:#F5A33A;color:#0C182A;border-radius:10px;padding:6px 10px;font-weight:800">HK</span><h3 id="rvt"></h3><button type="button" aria-label="Close" id="rvx">×</button></div><div class="rv-steps" id="rvs"></div><div class="rv-bd" id="rvb"></div></div>`;
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    $('#rvx').onclick = close; ov.addEventListener('click', e => { if (e.target === ov) close() });
    stepFn();
  }
  function close() { const o = $('#rvov'); if (o) o.remove(); document.body.style.overflow = '' }
  function frame(title, step, html) { $('#rvt').textContent = title; $('#rvs').innerHTML = step ? [1, 2, 3, 4].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('') : ''; $('#rvb').innerHTML = html; $('#rvb').scrollTop = 0; const ov = $('#rvov'); if (ov) ov.scrollTop = 0 }
  function msg(text, ok) { const m = $('#rvm'); if (!m) return; m.className = 'rv-msg show ' + (ok ? 'okk' : 'err'); m.textContent = text }

  /* step 1 — details */
  function s1() {
    if (!R) { const e = estimate(); R = { wo: newWO(), created: today().toISOString(), lock: addDays(today(), 14).toISOString(), est: e, dep: 'wo10' } }
    const c = R.c || {};
    const minD = addDays(today(), 1).toISOString().slice(0, 10);
    frame(T('Reserve my kitchen', 'Réserver ma cuisine'), 1, `
      <h4>${T('1 · Your details', '1 · Vos coordonnées')}</h4><p class="s">${T('Your 3D design is saved with your reservation. We never share your information.', 'Votre design 3D est enregistré avec votre réservation. Nous ne partageons jamais vos informations.')}</p>
      <div class="rv-g">
        <label>${T('First name', 'Prénom')} *<input id="r_fn" autocomplete="given-name" value="${esc2(c.fn)}"></label>
        <label>${T('Last name', 'Nom')} *<input id="r_ln" autocomplete="family-name" value="${esc2(c.ln)}"></label>
        <label>Email *<input id="r_em" type="email" autocomplete="email" value="${esc2(c.em)}"></label>
        <label>${T('Phone', 'Téléphone')} *<input id="r_ph" type="tel" autocomplete="tel" value="${esc2(c.ph)}"></label>
        <label class="f">${T('Project address', 'Adresse du projet')} *<input id="r_ad" autocomplete="street-address" value="${esc2(c.ad)}"></label>
        <label>${T('City', 'Ville')}<select id="r_ci">${['Ottawa', 'Gatineau', 'Kanata', 'Orléans', 'Barrhaven', 'Nepean', 'Aylmer', 'Hull', 'Other / Autre'].map(x => `<option${c.ci === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
        <label>${T('Postal code', 'Code postal')}<input id="r_pc" autocomplete="postal-code" value="${esc2(c.pc)}"></label>
        <label>${T('Free in-home measure — preferred date', 'Mesure gratuite — date souhaitée')}<input id="r_md" type="date" min="${minD}" value="${esc2(c.md)}"></label>
        <label>${T('Time', 'Heure')}<select id="r_mt">${[['Morning (9–12)', 'Matin (9 h–12 h)'], ['Afternoon (12–5)', 'Après-midi (12 h–17 h)'], ['Evening (5–8)', 'Soir (17 h–20 h)']].map(x => `<option${c.mt === x[0] ? ' selected' : ''} value="${x[0]}">${T(x[0], x[1])}</option>`).join('')}</select></label>
        <label class="f">${T('Anything we should know? (optional)', 'Autre chose à savoir ? (optionnel)')}<textarea id="r_no" rows="2">${esc2(c.no)}</textarea></label>
      </div>
      <div class="rv-msg" id="rvm"></div>
      <div class="rv-ft"><span style="font-size:13px;color:#5b6578">🔒 ${T('Secure · No payment yet', 'Sécurisé · Aucun paiement pour l’instant')}</span><button class="rv-b g" id="rvn">${T('Continue →', 'Continuer →')}</button></div>`);
    $('#rvn').onclick = () => {
      const g = id => $('#' + id).value.trim();
      const c2 = { fn: g('r_fn'), ln: g('r_ln'), em: g('r_em'), ph: g('r_ph'), ad: g('r_ad'), ci: g('r_ci'), pc: g('r_pc'), md: g('r_md'), mt: g('r_mt'), no: g('r_no') };
      if (!c2.fn || !c2.ln || !c2.ph || !c2.ad) return msg(T('Please fill in your name, phone and address.', 'Veuillez indiquer votre nom, téléphone et adresse.'));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c2.em)) return msg(T('Please enter a valid email — your work order and receipt are sent there.', 'Veuillez entrer un courriel valide — votre bon de travail et reçu y seront envoyés.'));
      R.c = c2; s2();
    };
  }

  /* step 2 — review + deposit */
  function s2() {
    R.est = estimate(); const e = R.est; const opts = depositOptions(e);
    frame(T('Reserve my kitchen', 'Réserver ma cuisine'), 2, `
      <h4>${T('2 · Review your design', '2 · Vérifiez votre design')}</h4><p class="s">${T('Work order', 'Bon de travail')} <b>${R.wo}</b> · ${R.c.fn} ${R.c.ln}</p>
      <div class="rv-sum">${designLines().map(([a, b]) => `<div><b>${esc2(a)}</b><span>${esc2(b)}</span></div>`).join('')}</div>
      <div class="rv-est"><div><div style="font-size:12.5px;opacity:.75">${T('Your estimate, installed', 'Votre estimation, installée')}${e.pct ? ' · ' + T('Christmas Sale', 'Vente de Noël') + ' −' + Math.round(e.pct * 100) + '%' : ''}</div><big>${money(e.lo)} – ${money(e.hi)}</big></div><div style="font-size:12.5px;opacity:.85;max-width:240px">${T('Final price confirmed after your free in-home measure. Taxes extra.', 'Prix final confirmé après la mesure gratuite. Taxes en sus.')}</div></div>
      <div class="rv-lock">⏳ <span>${T('Your price is <b>locked for 14 days</b> — until', 'Votre prix est <b>bloqué 14 jours</b> — jusqu’au')} <b>${dstr(new Date(R.lock))}</b>.</span></div>
      <h4 style="font-size:16px;margin-top:6px">${T('Your deposit — 10%', 'Votre dépôt — 10 %')}</h4>
      ${opts.map(o => `<label class="rv-opt${R.dep === o.id ? ' on' : ''}"><input type="radio" name="rdep" value="${o.id}"${R.dep === o.id ? ' checked' : ''}><div><b>${o.n}</b><span>${o.d}</span></div><em>${money(o.amt)}</em></label>`).join('')}
      <div class="rv-ft"><button class="rv-b o" id="rvp">← ${T('Back', 'Retour')}</button><button class="rv-b g" id="rvn">${T('Continue →', 'Continuer →')}</button></div>`);
    document.querySelectorAll('input[name=rdep]').forEach(r => r.onchange = () => { R.dep = r.value; document.querySelectorAll('.rv-opt').forEach(x => x.classList.toggle('on', x.contains(r))) });
    $('#rvp').onclick = s1; $('#rvn').onclick = () => { const o = depositOptions(R.est).find(x => x.id === R.dep); R.amt = o.amt; R.depName = o.n; s3() };
  }

  /* step 3 — work order + e-signature */
  function s3() {
    const e = R.est;
    frame(T('Reserve my kitchen', 'Réserver ma cuisine'), 3, `
      <h4>${T('3 · Your work order', '3 · Votre bon de travail')}</h4><p class="s">${T('Please read and sign electronically.', 'Veuillez lire et signer électroniquement.')}</p>
      <div class="rv-row"><span>${T('Work order', 'Bon de travail')}</span><b>${R.wo}</b></div>
      <div class="rv-row"><span>${T('Client', 'Client')}</span><b>${esc2(R.c.fn + ' ' + R.c.ln)}</b></div>
      <div class="rv-row"><span>${T('Project address', 'Adresse')}</span><b>${esc2(R.c.ad + ', ' + R.c.ci + ' ' + R.c.pc)}</b></div>
      <div class="rv-row"><span>${T('Estimate (installed)', 'Estimation (installée)')}</span><b>${money(e.lo)} – ${money(e.hi)}</b></div>
      <div class="rv-row"><span>${esc2(R.depName)}</span><b>${money(R.amt)}</b></div>
      <div class="rv-row"><span>${T('Free in-home measure', 'Mesure gratuite')}</span><b>${R.c.md ? dstr(new Date(R.c.md + 'T12:00')) + ' · ' : ''}${esc2(R.c.mt)}</b></div>
      <ul class="rv-terms">
        <li>${T('This work order reserves your project and design with HomeKitchen.ca. It is based on your online 3D design.', 'Ce bon de travail réserve votre projet et votre design avec HomeKitchen.ca. Il est basé sur votre design 3D en ligne.')}</li>
        <li>${T('The estimate is indicative. Your final price is confirmed in writing after the free in-home measure, before any work starts.', 'L’estimation est indicative. Le prix final est confirmé par écrit après la mesure gratuite, avant le début des travaux.')}</li>
        <li>${T('Your deposit is 100% credited to your kitchen. Refund and cancellation conditions are stated in your final contract.', 'Votre dépôt est 100 % crédité à votre cuisine. Les conditions de remboursement et d’annulation figurent dans votre contrat final.')}</li>
        <li>${T('Your price is locked until', 'Votre prix est bloqué jusqu’au')} ${dstr(new Date(R.lock))}. ${T('Christmas Sale offers end January 31, 2027.', 'Les offres de la Vente de Noël se terminent le 31 janvier 2027.')}</li>
        <li>${T('Payment by Interac e-Transfer. An official receipt is emailed once your deposit is received.', 'Paiement par virement Interac. Un reçu officiel est envoyé par courriel à la réception du dépôt.')}</li>
        <li>${T('Taxes (HST / GST+QST) apply to the final invoice.', 'Les taxes (TVH / TPS+TVQ) s’appliquent à la facture finale.')}</li>
      </ul>
      <div class="rv-g" style="margin-top:14px">
        <label class="f">${T('Type your full name to sign', 'Tapez votre nom complet pour signer')} *<input id="r_sg" placeholder="${esc2(R.c.fn + ' ' + R.c.ln)}" value="${esc2(R.sig || '')}"></label>
      </div>
      <div class="rv-sig" id="r_sgv">${esc2(R.sig || '')}</div>
      <label style="flex-direction:row;align-items:flex-start;gap:10px;font-weight:500;margin-top:8px"><input type="checkbox" id="r_ag" style="margin-top:3px;accent-color:#F5A33A"${R.ag ? ' checked' : ''}> ${T('I have read and accept this work order. I understand the final price is confirmed after the in-home measure.', 'J’ai lu et j’accepte ce bon de travail. Je comprends que le prix final est confirmé après la mesure à domicile.')}</label>
      <div class="rv-msg" id="rvm"></div>
      <div class="rv-ft"><button class="rv-b o" id="rvp">← ${T('Back', 'Retour')}</button><button class="rv-b g" id="rvn">${T('Sign & continue to deposit →', 'Signer et passer au dépôt →')}</button></div>`);
    $('#r_sg').oninput = e2 => { $('#r_sgv').textContent = e2.target.value };
    $('#rvp').onclick = s2;
    $('#rvn').onclick = () => {
      const sig = $('#r_sg').value.trim(); if (sig.length < 4) return msg(T('Please type your full name to sign.', 'Veuillez taper votre nom complet pour signer.'));
      if (!$('#r_ag').checked) return msg(T('Please check the box to accept the work order.', 'Veuillez cocher la case pour accepter le bon de travail.'));
      R.sig = sig; R.ag = true; R.signedAt = today().toISOString(); s4();
    };
  }

  /* step 4 — Interac e-Transfer */
  function s4() {
    frame(T('Pay your deposit', 'Payer votre dépôt'), 4, `
      <h4>${T('4 · Send your deposit by Interac e-Transfer', '4 · Envoyez votre dépôt par virement Interac')}</h4><p class="s">${T('Open your bank app → Interac e-Transfer → Send money, and use these details:', 'Ouvrez votre appli bancaire → Virement Interac → Envoyer, avec ces informations :')}</p>
      <div class="rv-pay">
        <div class="rv-row"><span>${T('Amount', 'Montant')}</span><span><code>${money(R.amt)}</code></span></div>
        <div class="rv-row"><span>${T('Send to', 'Destinataire')}</span><span><code>${HKB.etr}</code> <button class="rv-cp" data-cp="${HKB.etr}">${T('Copy', 'Copier')}</button></span></div>
        <div class="rv-row"><span>${T('Recipient name', 'Nom du destinataire')}</span><span><b>HomeKitchen</b></span></div>
        <div class="rv-row" style="border:0"><span>${T('Message (important)', 'Message (important)')}</span><span><code>${R.wo}</code> <button class="rv-cp" data-cp="${R.wo}">${T('Copy', 'Copier')}</button></span></div>
      </div>
      <p class="s" style="margin-top:12px">💡 ${T('If your bank asks for a security question, put the answer in the message and text it to', 'Si votre banque demande une question de sécurité, mettez la réponse dans le message et envoyez-la par texto au')} ${HKB.phone}. ${T('If the amount is over your daily limit, you can send it in two transfers.', 'Si le montant dépasse votre limite quotidienne, envoyez-le en deux virements.')}</p>
      <div class="rv-msg" id="rvm"></div>
      <div class="rv-ft"><button class="rv-b o" id="rvlater">${T('Pay later — save my reservation', 'Payer plus tard — garder ma réservation')}</button><button class="rv-b g" id="rvsent">✓ ${T('I’ve sent my e-Transfer', 'J’ai envoyé mon virement')}</button></div>`);
    document.querySelectorAll('.rv-cp').forEach(b => b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(b.dataset.cp); b.textContent = '✓' });
    $('#rvsent').onclick = () => submit('sent'); $('#rvlater').onclick = () => submit('later');
  }

  function woLink(status) {
    const d = { wo: R.wo, fn: R.c.fn, ln: R.c.ln, ci: R.c.ci, lo: Math.round(R.est.lo), hi: Math.round(R.est.hi), amt: R.amt, dn: R.depName, cr: R.created, lk: R.lock, md: R.c.md, mt: R.c.mt, sg: R.sig, st: status || 0, d: (typeof S !== 'undefined' ? S : null) };
    return location.origin + location.pathname + '?wo=' + b64(d);
  }
  function customerEmail(paid) {
    const L = designLines().slice(0, 14).map(([a, b]) => '  • ' + a + ': ' + b).join('\n');
    return `${T('Hi', 'Bonjour')} ${R.c.fn},

${T('Thank you for reserving your kitchen with HomeKitchen.ca!', 'Merci d’avoir réservé votre cuisine avec HomeKitchen.ca !')}

${T('WORK ORDER', 'BON DE TRAVAIL')}: ${R.wo}
${T('Signed electronically by', 'Signé électroniquement par')}: ${R.sig} — ${dstr(new Date(R.signedAt))}

${T('YOUR DESIGN', 'VOTRE DESIGN')}
${L}

${T('Estimate (installed, taxes extra)', 'Estimation (installée, taxes en sus)')}: ${money(R.est.lo)} – ${money(R.est.hi)}
${T('Price locked until', 'Prix bloqué jusqu’au')}: ${dstr(new Date(R.lock))}
${T('Free in-home measure requested', 'Mesure gratuite demandée')}: ${R.c.md || T('to be scheduled', 'à planifier')} ${R.c.mt}

${T('DEPOSIT', 'DÉPÔT')}: ${money(R.amt)} — ${R.depName}
${paid ? T('You told us you sent your Interac e-Transfer — thank you! Your official receipt will be emailed as soon as we confirm it (usually within 1 business day).', 'Vous nous avez indiqué avoir envoyé votre virement Interac — merci ! Votre reçu officiel vous sera envoyé dès sa confirmation (habituellement en 1 jour ouvrable).') : T('To confirm your reservation, please send an Interac e-Transfer of', 'Pour confirmer votre réservation, envoyez un virement Interac de') + ' ' + money(R.amt) + ' ' + T('to', 'à') + ' ' + HKB.etr + ' ' + T('with the message', 'avec le message') + ' ' + R.wo + '.'}

${T('Your work order & status page', 'Votre bon de travail et suivi')}: ${woLink(0)}
${T('Edit your 3D design', 'Modifier votre design 3D')}: ${designLink()}

${T('Questions? Call or WhatsApp', 'Questions ? Appelez ou WhatsApp')} ${HKB.phone} · ${HKB.email}

— HomeKitchen.ca · ${HKB.area}`;
  }

  async function submit(mode) {
    const btn = mode === 'sent' ? $('#rvsent') : $('#rvlater'); btn.disabled = true; btn.textContent = T('Sending…', 'Envoi…');
    const paid = mode === 'sent';
    const body = {
      _subject: (paid ? '💰 DEPOSIT SENT — ' : '📝 NEW RESERVATION — ') + R.wo + ' — ' + R.c.fn + ' ' + R.c.ln + ' (' + money(R.amt) + ')',
      _template: 'table', _captcha: 'false',
      _autoresponse: customerEmail(paid),
      work_order: R.wo, status: paid ? 'Customer says e-Transfer SENT — verify in bank, then send official receipt' : 'Reserved — deposit not sent yet (pay later)',
      name: R.c.fn + ' ' + R.c.ln, email: R.c.em, phone: R.c.ph, address: R.c.ad + ', ' + R.c.ci + ' ' + R.c.pc,
      measure: (R.c.md || '-') + ' ' + R.c.mt, notes: R.c.no || '-',
      estimate: money(R.est.lo) + ' – ' + money(R.est.hi), deposit_type: R.depName, deposit_amount: money(R.amt),
      price_locked_until: dstr(new Date(R.lock)), signed_by: R.sig, signed_at: R.signedAt,
      design: (typeof specText === 'function' ? specText() : ''), design_link: designLink(), work_order_link: woLink(paid ? 0 : 0),
      receipt_tool: location.origin + location.pathname + '#hk-receipt'
    };
    let ok = false;
    try { const r = await fetch('https://formsubmit.co/ajax/' + HKB.email, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); ok = r.ok } catch (e) { }
    R.sent = ok; R.paid = paid; try { localStorage.setItem('hk_wo', JSON.stringify(R)) } catch (e) { }
    done(ok, paid);
  }

  function done(ok, paid) {
    const waText = encodeURIComponent(`HomeKitchen ${R.wo} — ${R.c.fn} ${R.c.ln}. ${paid ? 'e-Transfer sent: ' + money(R.amt) : 'Reservation'} — ${woLink(0)}`);
    frame(T('You’re all set!', 'C’est confirmé !'), 0, `
      <div class="rv-ok"><div class="ck">✓</div><h4 style="font-size:22px">${T('Kitchen reserved', 'Cuisine réservée')} — ${R.wo}</h4>
      <p class="s">${ok ? T('We emailed your work order to', 'Nous avons envoyé votre bon de travail à') + ' <b>' + esc2(R.c.em) + '</b>.' : T('We couldn’t send the email automatically — tap WhatsApp below so we get it right away.', 'L’envoi automatique a échoué — touchez WhatsApp ci-dessous pour nous l’envoyer.')} ${paid ? T('Your official receipt follows as soon as your e-Transfer is confirmed.', 'Votre reçu officiel suivra dès la confirmation de votre virement.') : T('Send your e-Transfer anytime before', 'Envoyez votre virement avant le') + ' ' + dstr(new Date(R.lock)) + '.'}</p></div>
      <div class="rv-track">${STATUS.slice(0, 6).map((s, i) => `<div class="${i <= (paid ? 0 : 0) ? 'on' : ''}"><i></i>${T(s[0], s[1])}</div>`).join('')}</div>
      <div class="hk-cta"><button class="rv-b n" id="rvpdf">📄 ${T('Download work order (PDF)', 'Télécharger le bon de travail (PDF)')}</button><a class="rv-b o" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none" href="https://wa.me/${HKB.wa}?text=${waText}" target="_blank" rel="noopener">💬 WhatsApp ${HKB.phone}</a></div>
      <div class="hk-cta"><button class="rv-b o" id="rvtrack">📍 ${T('Open my status page', 'Ouvrir ma page de suivi')}</button><button class="rv-b g" id="rvclose">${T('Back to my design', 'Retour à mon design')}</button></div>`);
    $('#rvpdf').onclick = () => printDoc(workOrderDoc(R, false));
    $('#rvtrack').onclick = () => { location.href = woLink(0) };
    $('#rvclose').onclick = close;
  }

  /* ---------- printable documents ---------- */
  function docShell(title, inner) {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><style>
    body{font-family:Inter,Arial,sans-serif;color:#0C182A;margin:0;padding:36px 44px}.hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #F5A33A;padding-bottom:16px}
    .lg{display:flex;align-items:center;gap:10px;font:800 24px Georgia,serif}.lg span{background:#F5A33A;border-radius:10px;padding:6px 10px;font:800 16px Arial}.lg i{color:#F5A33A;font-style:normal}
    h1{font:700 26px Georgia,serif;margin:22px 0 4px}table{width:100%;border-collapse:collapse;margin:14px 0;font-size:13.5px}td{padding:8px 10px;border-bottom:1px solid #eadfce;vertical-align:top}td:first-child{color:#5b6578;width:34%}
    .tot{background:#0C182A;color:#fff}.tot td{color:#fff;font-weight:700;font-size:15px}.sm{font-size:12px;color:#5b6578}.paid{display:inline-block;border:3px solid #1f9d55;color:#1f9d55;font:900 26px Arial;padding:6px 18px;border-radius:10px;transform:rotate(-6deg)}
    .sig{font:italic 600 26px 'Brush Script MT',cursive}@media print{body{padding:18px}}</style></head><body>
    <div class="hd"><div class="lg"><span>HK</span>HomeKitchen<i>.ca</i></div><div class="sm" style="text-align:right">${HKB.area}<br>${HKB.phone} · ${HKB.email}<br>${HKB.web}</div></div>${inner}
    <p class="sm" style="margin-top:30px">${T('Thank you for choosing HomeKitchen.ca.', 'Merci d’avoir choisi HomeKitchen.ca.')}</p><script>setTimeout(()=>print(),400)<\/script></body></html>`;
  }
  function workOrderDoc(r) {
    const rows = designLines().map(([a, b]) => `<tr><td>${esc2(a)}</td><td>${esc2(b)}</td></tr>`).join('');
    return docShell(r.wo, `<h1>${T('Work Order', 'Bon de travail')} ${r.wo}</h1><div class="sm">${T('Created', 'Créé le')} ${dstr(new Date(r.created))}</div>
    <table><tr><td>${T('Client', 'Client')}</td><td><b>${esc2(r.c.fn + ' ' + r.c.ln)}</b><br>${esc2(r.c.ad)}, ${esc2(r.c.ci)} ${esc2(r.c.pc)}<br>${esc2(r.c.ph)} · ${esc2(r.c.em)}</td></tr>
    <tr><td>${T('Free in-home measure', 'Mesure gratuite')}</td><td>${esc2(r.c.md || '-')} ${esc2(r.c.mt)}</td></tr></table>
    <h3>${T('Design', 'Design')}</h3><table>${rows}</table>
    <table><tr><td>${T('Estimate (installed, taxes extra)', 'Estimation (installée, taxes en sus)')}</td><td>${money(r.est.lo)} – ${money(r.est.hi)}</td></tr><tr><td>${T('Price locked until', 'Prix bloqué jusqu’au')}</td><td>${dstr(new Date(r.lock))}</td></tr>
    <tr class="tot"><td>${esc2(r.depName)}</td><td>${money(r.amt)} — ${T('by Interac e-Transfer to', 'par virement Interac à')} ${HKB.etr} (${T('message', 'message')}: ${r.wo})</td></tr></table>
    <p class="sm">${T('The estimate is indicative; the final price is confirmed in writing after the in-home measure, before work starts. The deposit is 100% credited to the project. Refund and cancellation conditions are stated in the final contract. Taxes apply to the final invoice.', 'L’estimation est indicative; le prix final est confirmé par écrit après la mesure, avant les travaux. Le dépôt est 100 % crédité au projet. Les conditions de remboursement et d’annulation figurent au contrat final. Taxes applicables à la facture finale.')}</p>
    <p>${T('Signed electronically by', 'Signé électroniquement par')}: <span class="sig">${esc2(r.sig)}</span><br><span class="sm">${dstr(new Date(r.signedAt))}</span></p>`);
  }
  function receiptDoc(x) {
    return docShell('Receipt ' + x.no, `<div style="display:flex;justify-content:space-between;align-items:center"><h1>${T('Official Receipt', 'Reçu officiel')}</h1><span class="paid">${T('PAID', 'PAYÉ')}</span></div>
    <div class="sm">${T('Receipt', 'Reçu')} ${esc2(x.no)} · ${dstr(new Date(x.date + 'T12:00'))}</div>
    <table><tr><td>${T('Received from', 'Reçu de')}</td><td><b>${esc2(x.name)}</b><br>${esc2(x.email)}</td></tr><tr><td>${T('Work order', 'Bon de travail')}</td><td>${esc2(x.wo)}</td></tr>
    <tr><td>${T('Description', 'Description')}</td><td>${esc2(x.desc)}</td></tr><tr><td>${T('Payment method', 'Mode de paiement')}</td><td>Interac e-Transfer${x.ref ? ' · ' + T('ref.', 'réf.') + ' ' + esc2(x.ref) : ''}</td></tr>
    <tr class="tot"><td>${T('Amount received', 'Montant reçu')}</td><td>${money(+x.amt)} CAD</td></tr></table>
    <p class="sm">${T('This deposit is 100% credited to your kitchen project and will appear on your final invoice. Taxes apply to the final invoice.', 'Ce dépôt est 100 % crédité à votre projet de cuisine et apparaîtra sur votre facture finale. Taxes applicables à la facture finale.')}</p>`);
  }
  function printDoc(html) { const w = window.open('', '_blank'); if (!w) { alert(T('Please allow pop-ups to download the PDF.', 'Veuillez autoriser les fenêtres pour télécharger le PDF.')); return } w.document.open(); w.document.write(html); w.document.close() }

  /* ---------- status page (?wo=) ---------- */
  function statusPage(d) {
    open(() => {
      const st = Math.max(0, Math.min(STATUS.length - 1, +d.st || 0));
      frame(T('My kitchen project', 'Mon projet de cuisine'), 0, `
        <h4 style="font-size:22px">${T('Hi', 'Bonjour')} ${esc2(d.fn)} 👋</h4><p class="s">${T('Work order', 'Bon de travail')} <b>${esc2(d.wo)}</b> · ${esc2(d.ci || '')}</p>
        <div class="rv-track">${STATUS.map((s, i) => `<div class="${i <= st ? 'on' : ''}"><i></i>${T(s[0], s[1])}</div>`).join('')}</div>
        <div class="rv-est"><div><div style="font-size:12.5px;opacity:.75">${T('Your estimate', 'Votre estimation')}</div><big>${money(d.lo)} – ${money(d.hi)}</big></div><div style="font-size:13px">${esc2(d.dn)}: <b>${money(d.amt)}</b><br>${T('Price locked until', 'Prix bloqué jusqu’au')} ${dstr(new Date(d.lk))}</div></div>
        ${st === 0 ? `<div class="rv-pay"><div class="rv-row"><span>${T('Deposit by Interac e-Transfer', 'Dépôt par virement Interac')}</span><code>${money(d.amt)}</code></div><div class="rv-row"><span>${T('Send to', 'Destinataire')}</span><code>${HKB.etr}</code></div><div class="rv-row" style="border:0"><span>${T('Message', 'Message')}</span><code>${esc2(d.wo)}</code></div></div>` : ''}
        <div class="hk-cta"><button class="rv-b g" id="rvdes">🧊 ${T('Open my 3D design', 'Ouvrir mon design 3D')}</button><a class="rv-b o" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none" href="https://wa.me/${HKB.wa}?text=${encodeURIComponent('HomeKitchen ' + d.wo)}" target="_blank" rel="noopener">💬 ${T('Message us', 'Nous écrire')}</a></div>`);
      $('#rvdes').onclick = () => { if (d.d && typeof S !== 'undefined') { Object.assign(S, d.d); try { upd() } catch (e) { } } close(); const b = document.getElementById('builder'); b && b.scrollIntoView({ behavior: 'smooth' }) };
    });
  }

  /* ---------- owner tools (#hk-receipt) ---------- */
  function ownerTool() {
    open(() => {
      const rno = 'R-' + String(Date.now()).slice(-7);
      frame(T('Send an official receipt', 'Envoyer un reçu officiel'), 0, `
        <p class="s">${T('For HomeKitchen staff — when an e-Transfer arrives, fill this in. You get a PDF receipt and a ready email for the customer.', 'Pour l’équipe HomeKitchen — à la réception d’un virement, remplissez ceci pour obtenir un reçu PDF et un courriel prêt à envoyer.')}</p>
        <div class="rv-g">
          <label class="f">${T('Paste the customer’s work-order link (optional — fills everything)', 'Collez le lien du bon de travail (optionnel — remplit tout)')}<input id="o_ln" placeholder="https://…?wo=…"></label>
          <label>${T('Work order #', 'Bon de travail no')}<input id="o_wo"></label><label>${T('Receipt #', 'Reçu no')}<input id="o_no" value="${rno}"></label>
          <label>${T('Customer name', 'Nom du client')}<input id="o_nm"></label><label>${T('Customer email', 'Courriel du client')}<input id="o_em" type="email"></label>
          <label>${T('Amount received ($)', 'Montant reçu ($)')}<input id="o_am" type="number" min="0" step="0.01"></label><label>${T('Date received', 'Date de réception')}<input id="o_dt" type="date" value="${today().toISOString().slice(0, 10)}"></label>
          <label>${T('e-Transfer reference (optional)', 'Référence du virement (optionnel)')}<input id="o_rf"></label>
          <label>${T('New project status', 'Nouveau statut du projet')}<select id="o_st">${STATUS.map((s, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${T(s[0], s[1])}</option>`).join('')}</select></label>
          <label class="f">${T('Description', 'Description')}<input id="o_ds" value="${T('Kitchen project deposit', 'Dépôt — projet de cuisine')}"></label>
        </div>
        <div class="rv-msg" id="rvm"></div>
        <div class="hk-cta"><button class="rv-b n" id="o_pdf">📄 ${T('Receipt PDF', 'Reçu PDF')}</button><button class="rv-b g" id="o_mail">✉️ ${T('Email receipt to customer', 'Envoyer le reçu au client')}</button></div>`);
      let wd = null;
      $('#o_ln').oninput = e => { try { const q = new URL(e.target.value).searchParams.get('wo'); wd = unb64(q); $('#o_wo').value = wd.wo; $('#o_nm').value = wd.fn + ' ' + wd.ln; $('#o_am').value = wd.amt; $('#o_ds').value = (wd.dn || T('Deposit', 'Dépôt')) + ' — ' + wd.wo } catch (x) { } };
      const val = () => ({ wo: $('#o_wo').value.trim(), no: $('#o_no').value.trim(), name: $('#o_nm').value.trim(), email: $('#o_em').value.trim(), amt: $('#o_am').value, date: $('#o_dt').value, ref: $('#o_rf').value.trim(), desc: $('#o_ds').value.trim(), st: +$('#o_st').value });
      $('#o_pdf').onclick = () => { const x = val(); if (!x.name || !x.amt) return msg(T('Add the name and amount.', 'Ajoutez le nom et le montant.')); printDoc(receiptDoc(x)) };
      $('#o_mail').onclick = () => {
        const x = val(); if (!x.email || !x.amt) return msg(T('Add the customer email and amount.', 'Ajoutez le courriel et le montant.'));
        let status = '';
        if (wd) { wd.st = x.st; status = '\n' + T('Track your project', 'Suivez votre projet') + ': ' + location.origin + location.pathname + '?wo=' + b64(wd) }
        const body = `${T('Hi', 'Bonjour')} ${x.name.split(' ')[0]},\n\n${T('We received your Interac e-Transfer — thank you!', 'Nous avons bien reçu votre virement Interac — merci !')}\n\n${T('OFFICIAL RECEIPT', 'REÇU OFFICIEL')} ${x.no}\n${T('Work order', 'Bon de travail')}: ${x.wo}\n${T('Amount received', 'Montant reçu')}: ${money(+x.amt)} CAD\n${T('Date', 'Date')}: ${x.date}\n${T('Method', 'Mode')}: Interac e-Transfer${x.ref ? ' (' + x.ref + ')' : ''}\n${T('Description', 'Description')}: ${x.desc}\n\n${T('This deposit is 100% credited to your kitchen project.', 'Ce dépôt est 100 % crédité à votre projet de cuisine.')}${status}\n\n${T('Next step: we will confirm your free in-home measure appointment.', 'Prochaine étape : nous confirmerons votre rendez-vous de mesure gratuite.')}\n\n— HomeKitchen.ca · ${HKB.phone} · ${HKB.email}`;
        location.href = 'mailto:' + encodeURIComponent(x.email) + '?subject=' + encodeURIComponent(T('Your HomeKitchen receipt', 'Votre reçu HomeKitchen') + ' ' + x.no + ' — ' + x.wo) + '&body=' + encodeURIComponent(body);
        msg(T('Your email app opened with the receipt. Tip: also attach the Receipt PDF.', 'Votre application courriel s’est ouverte avec le reçu. Astuce : joignez aussi le reçu PDF.'), true);
      };
    });
  }

  /* ---------- entry points ---------- */
  function addButtons() {
    const pr = document.getElementById('pr'); const box = pr && pr.closest('.price');
    if (box && !document.getElementById('hkres')) {
      const d = document.createElement('div'); d.className = 'hk-cta'; d.style.gridColumn = '1/-1';
      d.innerHTML = `<button class="rv-b g" id="hkres" type="button">🔒 <span data-fr="Réserver ma cuisine — bloquer ce prix">Reserve my kitchen — lock this price</span></button>`;
      box.appendChild(d); d.querySelector('button').onclick = start;
    }
    const qf = document.getElementById('qf');
    if (qf && !document.getElementById('hkres2')) {
      const d = document.createElement('div'); d.className = 'hk-cta';
      d.innerHTML = `<button class="rv-b n" id="hkres2" type="button" style="width:100%">🔒 <span data-fr="Prêt ? Réservez en ligne et bloquez votre prix">Ready? Reserve online & lock your price</span></button>`;
      qf.appendChild(d); d.querySelector('button').onclick = start;
    }
    // keep FR labels in sync
    setInterval(() => { document.querySelectorAll('#hkres span,#hkres2 span').forEach(s => { s.textContent = T(s.id === '' && s.parentElement.id === 'hkres' ? 'Reserve my kitchen — lock this price' : s.parentElement.id === 'hkres' ? 'Reserve my kitchen — lock this price' : 'Ready? Reserve online & lock your price', s.dataset.fr) }) }, 800);
  }
  function start() { R = null; open(s1) }
  window.HKReserve = { start, ownerTool };

  function init() {
    addButtons();
    const q = new URLSearchParams(location.search).get('wo');
    if (q) { try { statusPage(unb64(q)) } catch (e) { } }
    if (location.hash === '#hk-receipt') ownerTool();
    addEventListener('hashchange', () => { if (location.hash === '#hk-receipt') ownerTool() });
  }
  if (document.readyState === 'complete') setTimeout(init, 300); else addEventListener('load', () => setTimeout(init, 300));
})();
