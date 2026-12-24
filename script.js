// 1 · O botão que acompanha a leitura some enquanto houver outro botão do WhatsApp na tela.
(function () {
  var flutuante = document.getElementById('zap-flutuante');
  if (!flutuante || !('IntersectionObserver' in window)) return;
  var visiveis = new Set();
  var io = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) { e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target); });
    flutuante.classList.toggle('escondido', visiveis.size > 0);
  }, { threshold: 0.4 });
  document.querySelectorAll('.btn-zap:not(.flutuante)').forEach(function (b) { io.observe(b); });
  // nunca por cima da ficha, nem quando só o começo dela aparece (celular baixo)
  var ficha = document.getElementById('ficha');
  if (ficha) new IntersectionObserver(function (e) { e[0].isIntersecting ? visiveis.add(ficha) : visiveis.delete(ficha); flutuante.classList.toggle('escondido', visiveis.size > 0); }).observe(ficha);
})();

// 2 · O risco à mão se desenha uma vez, quando aparece na tela. Sem JavaScript ele já nasce desenhado.
(function () {
  var riscos = document.querySelectorAll('.risco');
  if (!riscos.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.remove('espera');
      e.target.classList.add('desenha');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  riscos.forEach(function (r) { r.classList.add('espera'); io.observe(r); });
})();

// 3 · O link do passo 2 leva à pergunta da senha já aberta. Sem JavaScript ele leva até ela, fechada.
(function () {
  var pergunta = document.getElementById('senha');
  if (!pergunta) return;
  document.querySelectorAll('a[href="#senha"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      pergunta.open = true;
      pergunta.scrollIntoView({ block: 'start' });
      pergunta.querySelector('summary').focus({ preventScroll: true });
    });
  });
  if (location.hash === '#senha') pergunta.open = true;
})();

// 4 · A ficha: parcela e órgão entram na mensagem do WhatsApp, e a pessoa vê a mensagem se montando.
// Nada é calculado nem guardado aqui: a conta sai da consulta, na conversa.
// Sem JavaScript os botões continuam valendo, com a mensagem padrão do link.
(function () {
  var ficha = document.getElementById('ficha');
  var parcela = document.getElementById('parcela');
  var onde = document.getElementById('onde');
  var recado = document.getElementById('recado');
  var texto = document.getElementById('recado-texto');
  var extraTela = document.getElementById('recado-extra');
  var resto = document.getElementById('recado-resto');
  var fala = document.getElementById('recado-fala');
  if (!ficha || !parcela || !onde || !recado || !texto || !extraTela || !resto || !fala) return;

  var lugares = { pref: 'da Prefeitura de São Paulo', iprem: 'do IPREM', pmesp: 'da PMESP', estado: 'do Governo do Estado de São Paulo', spprev: 'da SPPREV' };
  // Governo do Estado e SPPREV: portabilidade sob consulta, então a mensagem deles fala só em simular o consignado
  var portSobConsulta = { estado: true, spprev: true };
  var botoes = [
    { id: 'cta-hero', sem: 'Olá! Vi o site e quero simular o meu consignado.' },
    { id: 'cta-final', sem: 'Olá! Vi o site e quero saber quanto sobra pra mim.' },
    { id: 'telefone-final', sem: 'Olá! Vi o site e quero saber quanto sobra pra mim.' },
    { id: 'zap-flutuante', sem: null }
  ].map(function (b) {
    var a = document.getElementById(b.id), corte = a ? a.href.indexOf('?text=') : -1;
    return corte < 0 ? null : { a: a, destino: a.href.slice(0, corte), com: decodeURIComponent(a.href.slice(corte + 6)), sem: b.sem };
  }).filter(Boolean);
  if (!botoes.length) return;

  var ultimo = '';
  function montar() {
    var valor = parcela.value.replace(/[^\d.,]/g, '').slice(0, 9);
    if (valor !== parcela.value) parcela.value = valor;
    // o órgão vem no começo da mensagem: é a parte que aparece na lista de conversas
    var lugar = lugares[onde.value], extra = lugar ? ' Sou ' + lugar : '';
    if (/\d/.test(valor)) extra += (extra ? ' e pago' : ' Pago') + ' R$ ' + valor + ' de parcela';
    if (extra) extra += '.';
    botoes.forEach(function (b, i) {
      var abre = b.sem && portSobConsulta[onde.value] ? b.sem : b.com;
      abre = abre.replace(/^Olá!/, '');
      b.a.href = b.destino + '?text=' + encodeURIComponent('Olá!' + extra + abre);
      if (i === 0) resto.textContent = abre;
    });
    extraTela.textContent = extra;
    recado.classList.toggle('aberto', !!extra);
    if (extra !== ultimo) {
      extraTela.classList.remove('novo');
      void extraTela.offsetWidth;            // recomeça a piscada curta que mostra o que acabou de entrar
      if (extra) extraTela.classList.add('novo');
      ultimo = extra;
    }
  }

  ficha.addEventListener('input', montar);
  // quem usa leitor de tela ouve a mensagem pronta ao sair do campo, não a cada tecla
  ficha.addEventListener('change', function () { montar(); fala.textContent = ultimo ? 'Sua mensagem vai assim: ' + texto.textContent : ''; });
  parcela.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); montar(); parcela.blur(); }
  });
  window.addEventListener('pageshow', montar);   // voltou pelo "voltar" com a ficha preenchida: o link acompanha
  montar();
})();
