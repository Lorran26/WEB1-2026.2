
const formulario = document.getElementById("form-pedido");
const campoNome = document.getElementById("nome");
const campoLanche = document.getElementById("lanche");
const campoQuantidade = document.getElementById("quantidade");
const campoPimenta = document.getElementById("pimenta");
const valorPimenta = document.getElementById("valor-pimenta");
const campoHorario = document.getElementById("horario");
const campoObservacoes = document.getElementById("observacoes");
const mensagens = document.getElementById("mensagens");
const listaPedidos = document.getElementById("lista-pedidos");
const contador = document.getElementById("contador");
const totalGeral = document.getElementById("total-geral");
const botaoAdicionar = document.getElementById("btn-adicionar");

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function obterRadioMarcado(nomeDoGrupo) {
  const opcoes = document.querySelectorAll(
    'input[name="' + nomeDoGrupo + '"]'
  );

  for (const opcao of opcoes) {
    if (opcao.checked) {
      return opcao;
    }
  }

  return null;
}

function obterAdicionais() {
  const marcados = document.querySelectorAll(
    'input[name="adicional"]:checked'
  );

  const nomes = [];
  let soma = 0;

  marcados.forEach(function(item) {
    nomes.push(item.value);
    soma = soma + Number(item.dataset.preco);
  });

  return { nomes: nomes, soma: soma };
}

campoPimenta.addEventListener("input", function() {
  valorPimenta.textContent = campoPimenta.value;
});

function limparErros() {
  mensagens.replaceChildren();

  const camposComErro = document.querySelectorAll(".erro");
  camposComErro.forEach(function(campo) {
    campo.classList.remove("erro");
  });
}

function mostrarErro(campo, texto) {
  campo.classList.add("erro");

  const paragrafo = document.createElement("p");
  paragrafo.textContent = texto;
  mensagens.appendChild(paragrafo);
}

function validarFormulario() {
  limparErros();
  let valido = true;

  if (campoNome.value.trim() === "") {
    mostrarErro(campoNome, "Informe o nome do cliente.");
    valido = false;
  }

  if (campoLanche.value === "") {
    mostrarErro(campoLanche, "Selecione um lanche.");
    valido = false;
  }

  const tamanho = obterRadioMarcado("tamanho");
  if (tamanho === null) {
    const grupoTamanho = document.querySelectorAll('input[name="tamanho"]');
    grupoTamanho.forEach(function(opcao) {
      opcao.classList.add("erro");
    });
    const paragrafo = document.createElement("p");
    paragrafo.textContent = "Selecione um tamanho.";
    mensagens.appendChild(paragrafo);
    valido = false;
  }

  const entrega = obterRadioMarcado("entrega");
  if (entrega === null) {
    const grupoEntrega = document.querySelectorAll('input[name="entrega"]');
    grupoEntrega.forEach(function(opcao) {
      opcao.classList.add("erro");
    });
    const paragrafo = document.createElement("p");
    paragrafo.textContent = "Selecione a forma de entrega.";
    mensagens.appendChild(paragrafo);
    valido = false;
  }

  if (campoHorario.value === "") {
    mostrarErro(campoHorario, "Informe o horário do pedido.");
    valido = false;
  }

  const quantidade = Number(campoQuantidade.value);
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10) {
    mostrarErro(campoQuantidade, "A quantidade deve ser um número de 1 a 10.");
    valido = false;
  }

  return valido;
}

function criarParagrafo(texto) {
  const paragrafo = document.createElement("p");
  paragrafo.textContent = texto;
  return paragrafo;
}

function criarCartaoPedido(dados) {
  const cartao = document.createElement("article");
  cartao.classList.add("card-pedido");
  cartao.dataset.subtotal = dados.subtotal.toFixed(2);

  const titulo = document.createElement("h3");
  titulo.textContent = dados.nome + " — " + dados.lanche + " (" + dados.tamanho + ")";
  cartao.appendChild(titulo);

  cartao.appendChild(criarParagrafo(
    "Qtd: " + dados.quantidade + " | " + dados.entrega + " às " + dados.horario
  ));

  if (dados.telefone !== "") {
    cartao.appendChild(criarParagrafo("Telefone: " + dados.telefone));
  }

  cartao.appendChild(criarParagrafo("Pimenta: " + dados.pimenta + "/5"));

  if (dados.adicionais.nomes.length > 0) {
    const ul = document.createElement("ul");

    dados.adicionais.nomes.forEach(function(nome) {
      const li = document.createElement("li");
      li.textContent = nome;
      ul.appendChild(li);
    });

    cartao.appendChild(ul);
  }

  if (dados.observacoes !== "") {
    cartao.appendChild(criarParagrafo("Obs.: " + dados.observacoes));
  }

  const subtotal = criarParagrafo("Subtotal: " + formatarMoeda(dados.subtotal));
  subtotal.classList.add("subtotal");
  cartao.appendChild(subtotal);

  const acoes = document.createElement("div");
  acoes.classList.add("acoes-cartao");

  const botaoPronto = document.createElement("button");
  botaoPronto.type = "button";
  botaoPronto.classList.add("btn-cartao");
  botaoPronto.textContent = "Pronto";
  botaoPronto.addEventListener("click", function() {
    cartao.classList.toggle("pronto");

    if (cartao.classList.contains("pronto")) {
      botaoPronto.textContent = "Desmarcar pronto";
    } else {
      botaoPronto.textContent = "Pronto";
    }
  });

  const botaoRemover = document.createElement("button");
  botaoRemover.type = "button";
  botaoRemover.classList.add("btn-cartao", "btn-remover");
  botaoRemover.textContent = "Remover";

  botaoRemover.addEventListener("click", function() {
    cartao.remove();
    atualizarResumo();
  });

  acoes.appendChild(botaoPronto);
  acoes.appendChild(botaoRemover);
  cartao.appendChild(acoes);

  return cartao;
}

function atualizarResumo() {
  const cartoes = document.querySelectorAll(".card-pedido");
  let total = 0;

  cartoes.forEach(function(cartao) {
    total = total + Number(cartao.dataset.subtotal);
  });

  if (cartoes.length === 0) {
    contador.textContent = "Nenhum pedido registrado";
    mostrarEstadoVazio();
  } else {
    contador.textContent = cartoes.length +
      (cartoes.length === 1 ? " pedido registrado" : " pedidos registrados");
  }

  totalGeral.textContent = formatarMoeda(total);
}

function mostrarEstadoVazio() {
  const estado = document.createElement("div");
  estado.classList.add("estado-vazio");

  const icone = document.createElement("span");
  icone.classList.add("icone-vazio");
  icone.textContent = "☷";

  const texto = document.createElement("p");
  texto.textContent = "Seus pedidos aparecerão aqui.";

  const detalhe = document.createElement("small");
  detalhe.textContent = "Adicione o primeiro pedido pelo formulário.";

  estado.appendChild(icone);
  estado.appendChild(texto);
  estado.appendChild(detalhe);
  listaPedidos.appendChild(estado);
}

formulario.addEventListener("submit", function(evento) {
  evento.preventDefault();

  if (!validarFormulario()) {
    return;
  }

  const nome = campoNome.value.trim();
  const telefone = document.getElementById("telefone").value.trim();
  const lanche = campoLanche;
  const opcaoEscolhida = lanche.options[lanche.selectedIndex];
  const precoLanche = Number(opcaoEscolhida.dataset.preco);

  const tamanho = obterRadioMarcado("tamanho");
  const precoTamanho = Number(tamanho.dataset.preco);

  const adicionais = obterAdicionais();
  const quantidade = Number(campoQuantidade.value);
  const entrega = obterRadioMarcado("entrega");

  const subtotal = (precoLanche + precoTamanho + adicionais.soma) * quantidade;

  const dadosPedido = {
    nome: nome,
    telefone: telefone,
    lanche: lanche.value,
    tamanho: tamanho.value,
    quantidade: quantidade,
    adicionais: adicionais,
    pimenta: campoPimenta.value,
    entrega: entrega.value,
    horario: campoHorario.value,
    observacoes: campoObservacoes.value.trim(),
    subtotal: subtotal
  };

  const estadoVazio = listaPedidos.querySelector(".estado-vazio");
  if (estadoVazio !== null) {
    estadoVazio.remove();
  }

  const cartao = criarCartaoPedido(dadosPedido);
  listaPedidos.appendChild(cartao);

  atualizarResumo();

  formulario.reset();
  valorPimenta.textContent = campoPimenta.value;
  limparErros();
  campoNome.focus();
});

formulario.addEventListener("reset", function() {
  Promise.resolve().then(function() {
    valorPimenta.textContent = campoPimenta.value;
    limparErros();
  });
});

atualizarResumo();