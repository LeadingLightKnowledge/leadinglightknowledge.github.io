// Leading Light: lista de espera.
// O formulário envia para o endereço em data-endpoint. Com a MailerLite, é o endereço que aparece no
// código de incorporação do formulário (https://assets.mailerlite.com/jsonp/<conta>/forms/<formulário>/subscribe).
// Sem destino, nada é enviado e a página diz isso com clareza.
(function () {
  var form = document.getElementById('lista-form');
  if (!form) return;
  var msg = document.getElementById('lista-msg');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var endpoint = form.getAttribute('data-endpoint');
    var email = form.elements['email'];
    if (!email.value || email.validity.typeMismatch) {
      msg.textContent = 'Confira o e-mail: parece faltar alguma coisa.';
      email.focus();
      return;
    }
    if (!endpoint) {
      msg.textContent = 'A lista ainda não está aberta. Volte em alguns dias.';
      return;
    }
    // campo escondido que só robô preenche: finge que deu certo e não envia
    if (form.elements['apelido'] && form.elements['apelido'].value) {
      form.reset();
      msg.textContent = 'Pronto. A gente escreve quando abrir.';
      return;
    }
    var dados = new FormData();
    if (endpoint.indexOf('mailerlite') !== -1) {
      dados.append('fields[email]', email.value);
      dados.append('fields[para]', form.elements['para'].value);
      dados.append('ml-submit', '1');
      dados.append('anticsrf', 'true');
    } else {
      dados.append('email', email.value);
      dados.append('para', form.elements['para'].value);
    }
    msg.textContent = 'Enviando…';
    fetch(endpoint, { method: 'POST', body: dados, headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        return r.json().catch(function () { return {}; });
      })
      .then(function (j) {
        if (j && j.success === false) throw new Error('recusado');
        form.reset();
        msg.textContent = 'Pronto. A gente escreve quando abrir.';
      })
      .catch(function () {
        msg.textContent = 'Não deu certo agora. Tente de novo em instantes.';
      });
  });
})();
