(() => {
  const script = document.currentScript;
  const menu = document.querySelector('.material-menu');
  if (!menu || document.getElementById('toetsbundel')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '📘 Herhalingsbundel toets';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', 'toetsbundel');
  const dialog = document.createElement('dialog');
  dialog.id = 'toetsbundel';
  dialog.setAttribute('aria-labelledby', 'bundeltitel');
  dialog.innerHTML = `
    <h2 id="bundeltitel">Herhalingsbundel toets</h2>
    <p class="onderwerp"></p>
    <a href="herhaling.pdf?v=bundel7" target="_blank" rel="noopener">Oefenbladen · ${script.dataset.pages} pagina’s (pdf)</a>
    <a href="herhaling-oplossingen.pdf?v=bundel7" target="_blank" rel="noopener">Oplossingen en lesfiche (pdf)</a>
    <h3>Wat heb je bij de toets nodig?</h3>
    <p class="materiaal"></p>
    <form method="dialog"><button type="submit">Sluiten</button></form>`;
  dialog.querySelector('.onderwerp').textContent = script.dataset.title;
  dialog.querySelector('.materiaal').textContent = script.dataset.material;
  button.addEventListener('click', () => dialog.showModal());
  menu.append(button);
  document.body.append(dialog);
})();
