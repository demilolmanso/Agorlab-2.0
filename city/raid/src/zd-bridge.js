// Puente Zascandealer ⇄ Tiny Strike: arranca un operativo directo (policía = CT) con el mapa, las rondas y los
// bots que pide el juego, cuenta lo que hiciste y le avisa al juego de la ciudad cuando termina.
import zdLook from './zd-look.js';
export default function zdBridge(game) {
  zdLook(game);
  const q = new URLSearchParams(location.search);
  const M = game.config.MATCH;
  const rounds = Math.max(1, Math.min(5, +q.get('r') || 2));
  M.WIN_ROUNDS = rounds; M.MAX_ROUNDS = rounds * 2 - 1;
  M.BOTS_PER_TEAM = Math.max(2, Math.min(5, +q.get('b') || 4));
  M.FREEZE_TIME = 5;
  const send = (m) => { try { parent.postMessage(Object.assign({ zd: 1 }, m), '*') } catch (e) { } };
  const S = { kills: 0, hs: 0, deaths: 0, defuse: 0, rounds: 0 };
  let done = false;
  game.events.on('kill', (d) => { if (d.killerIsLocal && d.victimTeam !== (game.player && game.player.team)) { S.kills++; if (d.headshot) S.hs++ } if (d.victimIsLocal) S.deaths++ });
  game.events.on('bomb:defused', (d) => { if (d && d.by === 'player') S.defuse++ });
  game.events.on('round:end', (d) => { if (d && d.winner === 'ct') S.rounds++ });
  game.events.on('game:end', (d) => {
    if (done) return; done = true;
    const team = (game.player && game.player.team) || 'ct';
    setTimeout(() => send({ type: 'end', win: d.winner === team, scores: d.scores, ...S }), 2600)
  });

  // pantalla de arranque: hace falta un click adentro para capturar el mouse
  const css = document.createElement('style');
  css.textContent = `#zd-go{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,rgba(10,30,70,.82),rgba(0,0,0,.94));color:#e8f0ff;font:600 15px/1.4 system-ui,Arial;text-align:center;cursor:pointer}
#zd-go h1{margin:0 0 6px;font:900 34px/1 system-ui,Arial;letter-spacing:.06em}#zd-go p{margin:4px 0;opacity:.85}#zd-go b.k{display:inline-block;margin-top:18px;padding:12px 26px;border-radius:8px;background:#1e5eff;color:#fff;font-size:18px;letter-spacing:.08em}
#zd-go small{display:block;margin-top:16px;opacity:.6;font-weight:400}
#hud-end-rewards,.end-actions,.end-rank-note,#hud-end-rank{display:none!important}
#zd-quit{position:fixed;left:14px;top:14px;z-index:1900;padding:8px 14px;border:0;border-radius:6px;background:rgba(0,0,0,.6);color:#fff;font:600 13px system-ui,Arial;cursor:pointer;display:none}`;
  document.head.appendChild(css);
  const go = document.createElement('div'); go.id = 'zd-go';
  const name = q.get('n') || 'Operativo antiterrorista';
  go.innerHTML = '<div><p>🚨 POLICÍA DE MAR DEL PLATA</p><h1>' + name.replace(/[<>&]/g, '') + '</h1><p>Eliminá a los terroristas o desactivá la bomba. Ganás con ' + rounds + (rounds === 1 ? ' ronda' : ' rondas') + '.</p>' +
    '<b class="k">' + (game.input && game.input.touchMode ? 'TOCÁ PARA ENTRAR' : 'CLICK PARA ENTRAR') + '</b><small>WASD moverse · mouse apuntar y disparar · R recargar · B comprar · E desactivar · Esc pausa</small></div>';
  document.body.appendChild(go);
  const quit = document.createElement('button'); quit.id = 'zd-quit'; quit.textContent = '✕ Abandonar operativo'; document.body.appendChild(quit);
  quit.onclick = () => { if (!done) { done = true; send({ type: 'quit', ...S }) } };
  let started = false;
  go.addEventListener('click', () => {
    go.remove();
    if (!started) { started = true; try { game.hud._startSoloMatch() } catch (e) { game.events.emit('ui:start', { mapId: game.selectedMapId }) } }
    else game.input && game.input.requestLock && game.input.requestLock();
  });
  // con el mouse suelto (pausa) aparece el botón para abandonar
  setInterval(() => { quit.style.display = started && !done && game.input && !game.input.locked ? 'block' : 'none' }, 250);
  // avisar que ya está listo para mostrarse (después del primer cuadro)
  let sent = false; const ready = () => { if (sent) return; sent = true; send({ type: 'ready' }) };
  const rf = game.renderFrame; game.renderFrame = () => { rf(); ready() };
  addEventListener('message', (e) => { if (e.data && e.data.zd && e.data.type === 'abort' && !done) { done = true; send({ type: 'quit', ...S }) } });
}
