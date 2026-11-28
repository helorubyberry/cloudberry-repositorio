document.addEventListener("DOMContentLoaded", () => {
  // Catálogo inicial exclusivo de itens de TI (sincronizado com a pasta imagens/)
  const PRODUTOS_TI_INICIAIS = [
    {
      id: 101,
      nome: "Roteador Wi-Fi 6 Dual-Band Gigabit",
      preco: 389.90,
      categoria: "Redes",
      desc: "4 antenas de alto ganho, suporte WPA3, VLANs e controle de banda QoS.",
      imagem: "imagens/Roteador Wi-Fi 6 Dual-Band Gigabit.jpg"
    },
    {
      id: 102,
      nome: "Switch Gerenciável MikroTik 16 Portas 25G CRS518",
      preco: 2490.00,
      categoria: "Redes",
      desc: "Switch empresarial L3 de alta densidade com portas SFP28 25G para backbone e datacenter.",
      imagem: "imagens/SWITCH MIKROTIK 16 portas 25G CRS518-16XS-2XQ-RM.jpg"
    },
    {
      id: 103,
      nome: "Memória RAM DDR4 16GB (2x8GB) 3200MHz",
      preco: 279.00,
      categoria: "Hardware",
      desc: "Módulos de baixa latência CL16 para multitarefa, compilação e máquinas virtuais.",
      imagem: "imagens/Memória RAM DDR4 16GB (2x8GB) 3200MHz.jpg"
    },
    {
      id: 104,
      nome: "Hub USB-C 7-em-1 HDMI 4K + Ethernet",
      preco: 169.90,
      categoria: "Acessórios",
      desc: "Saída HDMI 4K@60Hz, porta RJ45 Gigabit, 3x USB 3.0 e carregamento Power Delivery 100W.",
      imagem: "imagens/Hub USB-C 7-em-1 HDMI 4K + Ethernet.jpg"
    },
    {
      id: 105,
      nome: "Teclado Mecânico Compacto 60% RGB",
      preco: 289.90,
      categoria: "Periféricos",
      desc: "Switches mecânicos táteis, keycaps PBT double-shot e cabo USB-C removível.",
      imagem: "imagens/teclado mecanico 60%.jpg"
    },
    {
      id: 106,
      nome: "Teclado Compacto 60% Edition",
      preco: 249.00,
      categoria: "Periféricos",
      desc: "Layout minimalista 60% para setup otimizado, alta resposta e iluminação suave.",
      imagem: "imagens/teclado 60%.jpg"
    },
    {
      id: 107,
      nome: "Mousepad Gamer Sailor Moon XL",
      preco: 89.90,
      categoria: "Acessórios",
      desc: "Superfície speed de microfibra com base emborrachada antiderrapante e bordas costuradas.",
      imagem: "imagens/mousepad sailor moon.jpg"
    },
    {
      id: 108,
      nome: "Mouse Pad Pastel Rosa Minimalista",
      preco: 59.90,
      categoria: "Acessórios",
      desc: "Acabamento suave de alta precisão para sensores ópticos e laser.",
      imagem: "imagens/mouse pad rosa.jpg"
    }
  ];

  // Chaves novas no localStorage para não conflitar com a versão anterior
  let produtos = JSON.parse(localStorage.getItem("cloudberry_ti_produtos_v2")) || PRODUTOS_TI_INICIAIS;
  let carrinho = JSON.parse(localStorage.getItem("cloudberry_ti_carrinho_v2")) || [];
  let categoriaAtual = "todos";
  let termoBusca = "";

  // Elementos DOM
  const gridProdutos = document.getElementById("grid-produtos");
  const totalProdutosCount = document.getElementById("total-produtos-count");
  const inputBusca = document.getElementById("input-busca");
  const filtrosCategoria = document.getElementById("filtros-categoria");

  // Carrinho DOM
  const drawerCarrinho = document.getElementById("drawer-carrinho");
  const btnAbrirCarrinho = document.getElementById("btn-abrir-carrinho");
  const btnFecharCarrinho = document.getElementById("btn-fechar-carrinho");
  const overlayCarrinho = document.getElementById("overlay-carrinho");
  const listaCarrinho = document.getElementById("lista-carrinho");
  const carrinhoBadge = document.getElementById("carrinho-badge");
  const carrinhoSubtotal = document.getElementById("carrinho-subtotal");
  const carrinhoFrete = document.getElementById("carrinho-frete");
  const carrinhoTotal = document.getElementById("carrinho-total");
  const btnFinalizarPedido = document.getElementById("btn-finalizar-pedido");

  // Modais DOM
  const modalProduto = document.getElementById("modal-produto");
  const btnNovoProduto = document.getElementById("btn-novo-produto");
  const btnFecharModalProd = document.getElementById("btn-fechar-modal-prod");
  const formProduto = document.getElementById("form-produto");

  const modalCheckout = document.getElementById("modal-checkout");
  const btnFecharCheckout = document.getElementById("btn-fechar-checkout");
  const formCheckout = document.getElementById("form-checkout");
  const resumoCheckoutBox = document.getElementById("resumo-checkout-box");

  function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function salvarEstado() {
    localStorage.setItem("cloudberry_ti_produtos_v2", JSON.stringify(produtos));
    localStorage.setItem("cloudberry_ti_carrinho_v2", JSON.stringify(carrinho));
  }

  function renderizarProdutos() {
    const filtrados = produtos.filter((p) => {
      const matchCat = categoriaAtual === "todos" || p.categoria === categoriaAtual;
      const matchBusca =
        p.nome.toLowerCase().includes(termoBusca) ||
        p.desc.toLowerCase().includes(termoBusca);
      return matchCat && matchBusca;
    });

    totalProdutosCount.textContent = produtos.length;
    gridProdutos.innerHTML = "";

    if (filtrados.length === 0) {
      gridProdutos.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1; text-align: center; padding: 2rem;">Nenhum item de TI encontrado com esses filtros.</p>`;
      return;
    }

    filtrados.forEach((prod) => {
      const card = document.createElement("article");
      card.className = "card-produto";
      card.innerHTML = `
        <div class="card-produto__img">
          <span class="card-produto__cat">${prod.categoria}</span>
          <button class="btn-del-prod" data-id="${prod.id}" title="Remover item">✕</button>
          <img src="${prod.imagem || 'imagens/Roteador Wi-Fi 6 Dual-Band Gigabit.jpg'}" alt="${prod.nome}">
        </div>
        <div class="card-produto__body">
          <h3>${prod.nome}</h3>
          <p>${prod.desc}</p>
          <div class="card-produto__footer">
            <span class="preco">${formatarMoeda(prod.preco)}</span>
            <button class="btn-pastel-primary btn-add-cart" data-id="${prod.id}">+ Comprar</button>
          </div>
        </div>
      `;
      gridProdutos.appendChild(card);
    });

    document.querySelectorAll(".btn-add-cart").forEach((btn) => {
      btn.addEventListener("click", () => adicionarAoCarrinho(Number(btn.dataset.id)));
    });

    document.querySelectorAll(".btn-del-prod").forEach((btn) => {
      btn.addEventListener("click", () => removerProdutoCatalogo(Number(btn.dataset.id)));
    });
  }

  function removerProdutoCatalogo(id) {
    if (!confirm("Remover este item de TI da loja?")) return;
    produtos = produtos.filter((p) => p.id !== id);
    carrinho = carrinho.filter((item) => item.id !== id);
    salvarEstado();
    renderizarProdutos();
    atualizarCarrinhoUI();
  }

  function adicionarAoCarrinho(id) {
    const prod = produtos.find((p) => p.id === id);
    if (!prod) return;

    const existente = carrinho.find((item) => item.id === id);
    if (existente) {
      existente.qtd += 1;
    } else {
      carrinho.push({ ...prod, qtd: 1 });
    }

    salvarEstado();
    atualizarCarrinhoUI();
    drawerCarrinho.removeAttribute("hidden");
  }

  function alterarQtdCarrinho(id, delta) {
    carrinho = carrinho
      .map((item) => (item.id === id ? { ...item, qtd: item.qtd + delta } : item))
      .filter((item) => item.qtd > 0);

    salvarEstado();
    atualizarCarrinhoUI();
  }

  function atualizarCarrinhoUI() {
    const totalItens = carrinho.reduce((acc, item) => acc + item.qtd, 0);
    carrinhoBadge.textContent = totalItens;

    if (carrinho.length === 0) {
      listaCarrinho.innerHTML = `<p style="color: var(--text-muted); text-align: center; margin-top: 2rem;">Seu carrinho está vazio.</p>`;
      carrinhoSubtotal.textContent = "R$ 0,00";
      carrinhoFrete.textContent = "R$ 0,00";
      carrinhoTotal.textContent = "R$ 0,00";
      return;
    }

    listaCarrinho.innerHTML = "";
    let subtotal = 0;

    carrinho.forEach((item) => {
      subtotal += item.preco * item.qtd;
      const el = document.createElement("div");
      el.className = "cart-item";
      el.innerHTML = `
        <div class="cart-item__info">
          <h4>${item.nome}</h4>
          <span>${formatarMoeda(item.preco * item.qtd)}</span>
        </div>
        <div class="cart-item__qtd">
          <button class="btn-menos" data-id="${item.id}">-</button>
          <strong>${item.qtd}</strong>
          <button class="btn-mais" data-id="${item.id}">+</button>
        </div>
      `;
      listaCarrinho.appendChild(el);
    });

    const frete = subtotal >= 350 ? 0 : 24.90;
    const total = subtotal + frete;

    carrinhoSubtotal.textContent = formatarMoeda(subtotal);
    carrinhoFrete.textContent = frete === 0 ? "GRÁTIS" : formatarMoeda(frete);
    carrinhoTotal.textContent = formatarMoeda(total);

    document.querySelectorAll(".btn-menos").forEach((b) =>
      b.addEventListener("click", () => alterarQtdCarrinho(Number(b.dataset.id), -1))
    );
    document.querySelectorAll(".btn-mais").forEach((b) =>
      b.addEventListener("click", () => alterarQtdCarrinho(Number(b.dataset.id), 1))
    );
  }

  filtrosCategoria.addEventListener("click", (e) => {
    if (!e.target.classList.contains("chip")) return;
    document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    e.target.classList.add("active");
    categoriaAtual = e.target.dataset.cat;
    renderizarProdutos();
  });

  inputBusca.addEventListener("input", (e) => {
    termoBusca = e.target.value.toLowerCase().trim();
    renderizarProdutos();
  });

  btnAbrirCarrinho.addEventListener("click", () => drawerCarrinho.removeAttribute("hidden"));
  btnFecharCarrinho.addEventListener("click", () => drawerCarrinho.setAttribute("hidden", ""));
  overlayCarrinho.addEventListener("click", () => drawerCarrinho.setAttribute("hidden", ""));

  btnNovoProduto.addEventListener("click", () => modalProduto.removeAttribute("hidden"));
  btnFecharModalProd.addEventListener("click", () => modalProduto.setAttribute("hidden", ""));

  function lerImagemBase64(file) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  formProduto.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nome = document.getElementById("prod-nome").value;
    const preco = parseFloat(document.getElementById("prod-preco").value);
    const categoria = document.getElementById("prod-categoria").value;
    const desc = document.getElementById("prod-desc").value;
    const file = document.getElementById("prod-img").files[0];

    const imgBase64 = await lerImagemBase64(file);

    produtos.unshift({
      id: Date.now(),
      nome,
      preco,
      categoria,
      desc,
      imagem: imgBase64 || "imagens/Roteador Wi-Fi 6 Dual-Band Gigabit.jpg"
    });

    salvarEstado();
    renderizarProdutos();
    formProduto.reset();
    modalProduto.setAttribute("hidden", "");
  });

  btnFinalizarPedido.addEventListener("click", () => {
    if (carrinho.length === 0) return alert("Adicione itens de TI ao carrinho primeiro!");
    drawerCarrinho.setAttribute("hidden", "");
    resumoCheckoutBox.innerHTML = `
      <div>Quantidade de itens: ${carrinho.reduce((a, b) => a + b.qtd, 0)}</div>
      <div>Total do Pedido: <strong>${carrinhoTotal.textContent}</strong></div>
    `;
    modalCheckout.removeAttribute("hidden");
  });

  btnFecharCheckout.addEventListener("click", () => modalCheckout.setAttribute("hidden", ""));

  formCheckout.addEventListener("submit", (e) => {
    e.preventDefault();
    const cliente = document.getElementById("cliente-nome").value;
    const pagamento = document.getElementById("cliente-pagamento").value;
    const protocolo = Math.floor(100000 + Math.random() * 900000);

    alert(
      `✨ Pedido #${protocolo} confirmado com sucesso!\n\nCliente: ${cliente}\nPagamento: ${pagamento}\nTotal: ${carrinhoTotal.textContent}`
    );

    carrinho = [];
    salvarEstado();
    atualizarCarrinhoUI();
    formCheckout.reset();
    modalCheckout.setAttribute("hidden", "");
  });

  renderizarProdutos();
  atualizarCarrinhoUI();
});
