
const produtos = [
    {
        id: 1,
        nome: "Grease Blizzard Knuckle",
        preco: 520.00,
        imagem: "./imagens/Grease Blizzard Knuckle.jpeg"
    },
    {
        id: 2,
        nome: "Driver Build",
        preco: 480.00,
        imagem: "./imagens/images (1).jpg"
    },
    {
        id: 3,
        nome: "Driver Sclash",
        preco: 572.99,
        imagem: "./imagens/driverSclash.avif"
    },
    {
        id: 4,
        nome: "Transteam Gun",
        preco: 580.00,
        imagem: "./imagens/Transteam Gun.jpeg"
    },
    {
        id: 5,
        nome: "Nebulasteam Gun",
        preco: 569.99,
        imagem: "./imagens/Nebulasteam Gun.jpeg"
    },
    {
        id: 6,
        nome: "Evolt Driver",
        preco: 450.00,
        imagem: "./imagens/driverevol.webp"
    }
];

const vitrine = document.getElementById("vitrine");
const itensCarrinho = document.getElementById("itens-carrinho");
const total = document.getElementById("total");
const botaoFinalizar = document.getElementById("finalizar-compra");
const checkout = document.getElementById("checkout");
const formulario = document.getElementById("form-checkout");
const mensagemCep = document.getElementById("mensagem-cep");
const mensagemFinal = document.getElementById("mensagem-final");

let carrinho = [];

try {
    carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

    if (!Array.isArray(carrinho)) {
        carrinho = [];
    }
} catch (erro) {
    carrinho = [];
}

function salvarCarrinho() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function renderizarProdutos() {
    vitrine.innerHTML = "";

    produtos.forEach((produto) => {
        const card = document.createElement("article");

        card.classList.add("produto");

        const imagem = document.createElement("img");
        imagem.src = produto.imagem;
        imagem.alt = produto.nome;

        imagem.onerror = function () {
            this.alt = "Imagem indisponível: " + produto.nome;
        };

        const nome = document.createElement("h3");
        nome.textContent = produto.nome;

        const preco = document.createElement("p");
        preco.textContent = formatarPreco(produto.preco);

        const botao = document.createElement("button");
        botao.textContent = "Adicionar ao Carrinho";
        botao.classList.add("adicionar");
        botao.dataset.id = produto.id;

        card.appendChild(imagem);
        card.appendChild(nome);
        card.appendChild(preco);
        card.appendChild(botao);

        vitrine.appendChild(card);
    });
}

function adicionarCarrinho(id) {
    const produto = produtos.find(item => item.id === id);

    if (!produto) return;

    const itemExistente = carrinho.find(item => item.id === id);

    if (itemExistente) {
        itemExistente.quantidade++;
    } else {
        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }

    salvarCarrinho();
    renderizarCarrinho();
}

function removerCarrinho(id) {
    carrinho = carrinho.filter(item => item.id !== id);

    salvarCarrinho();
    renderizarCarrinho();
}

function calcularTotal() {
    return carrinho.reduce((soma, item) => {
        return soma + (item.preco * item.quantidade);
    }, 0);
}

function renderizarCarrinho() {
    itensCarrinho.innerHTML = "";

    if (carrinho.length === 0) {
        itensCarrinho.innerHTML = "<p>Seu carrinho está vazio.</p>";
    }

    carrinho.forEach((item) => {
        const elemento = document.createElement("article");

        elemento.classList.add("item-carrinho");

        const informacoes = document.createElement("div");

        const nome = document.createElement("h3");
        nome.textContent = item.nome;

        const preco = document.createElement("p");
        preco.textContent = "Preço: " + formatarPreco(item.preco);

        const quantidade = document.createElement("p");
        quantidade.textContent = "Quantidade: " + item.quantidade;

        const subtotal = document.createElement("p");
        subtotal.textContent = "Subtotal: " +
            formatarPreco(item.preco * item.quantidade);

        const botao = document.createElement("button");
        botao.textContent = "Remover";
        botao.classList.add("remover");
        botao.dataset.id = item.id;

        informacoes.appendChild(nome);
        informacoes.appendChild(preco);
        informacoes.appendChild(quantidade);
        informacoes.appendChild(subtotal);

        elemento.appendChild(informacoes);
        elemento.appendChild(botao);

        itensCarrinho.appendChild(elemento);
    });

    total.textContent = "Total: " + formatarPreco(calcularTotal());

    botaoFinalizar.disabled = carrinho.length === 0;
}

vitrine.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".adicionar");

    if (!botao) return;

    adicionarCarrinho(Number(botao.dataset.id));
});

itensCarrinho.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".remover");

    if (!botao) return;

    removerCarrinho(Number(botao.dataset.id));
});

botaoFinalizar.addEventListener("click", () => {
    if (carrinho.length === 0) return;

    checkout.hidden = false;

    document.getElementById("resumo-compra").textContent =
        "Total da compra: " + formatarPreco(calcularTotal());

    checkout.scrollIntoView({
        behavior: "smooth"
    });
});

async function buscarEndereco(cep) {
    const cepLimpo = cep.replace(/\D/g, "");

    if (!/^\d{8}$/.test(cepLimpo)) {
        mensagemCep.textContent = "Digite um CEP válido com 8 números.";
        mensagemCep.style.color = "red";
        return;
    }

    mensagemCep.textContent = "Buscando endereço...";
    mensagemCep.style.color = "#6845a8";

    try {
        const resposta = await fetch(
            `https://viacep.com.br/ws/${cepLimpo}/json/`
        );

        if (!resposta.ok) {
            throw new Error("Erro na comunicação com o ViaCEP.");
        }

        const dados = await resposta.json();

        if (dados.erro) {
            mensagemCep.textContent = "CEP não encontrado.";
            mensagemCep.style.color = "red";
            return;
        }

        document.getElementById("rua").value = dados.logradouro || "";
        document.getElementById("bairro").value = dados.bairro || "";

        document.getElementById("cidade").value =
            `${dados.localidade || ""}/${dados.uf || ""}`;

        mensagemCep.textContent = "Endereço encontrado com sucesso!";
        mensagemCep.style.color = "green";

    } catch (erro) {
        mensagemCep.textContent =
            "Não foi possível consultar o CEP. Tente novamente.";

        mensagemCep.style.color = "red";

        console.error(erro);
    }
}

document.getElementById("buscar-cep").addEventListener("click", () => {
    const cep = document.getElementById("input-cep").value;
    buscarEndereco(cep);
});

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (carrinho.length === 0) return;

    const rua = document.getElementById("rua").value;
    const numero = document.getElementById("numero").value;
    const cidade = document.getElementById("cidade").value;

    const valorFinal = calcularTotal();

    mensagemFinal.textContent =
        `Compra realizada com sucesso! Seu pedido no valor de ${formatarPreco(valorFinal)} será enviado para ${rua}, ${numero} - ${cidade}.`;

    carrinho = [];

    localStorage.removeItem("carrinho");

    renderizarCarrinho();

    checkout.hidden = true;

    formulario.reset();

    mensagemCep.textContent = "";

    mensagemFinal.scrollIntoView({
        behavior: "smooth"
    });
});

renderizarProdutos();
renderizarCarrinho();