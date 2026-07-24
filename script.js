let bancoDeDados = JSON.parse(localStorage.getItem('meuCaixaDB')) || [];

const displayEntradas = document.querySelector('.entrada .valor');
const displaySaidas = document.querySelector('.saida .valor');
const displayTotal = document.querySelector('.total .valor'); 
const tabelaCorpo = document.querySelector('tbody'); 

const formatarMoeda = (valor) => {
    return valor.toLocaleString('pt-BR', {style : 'currency', currency: 'BRL'});
};

let graficoBarrasInstancia = null;
let graficoPizzaInstancia = null;

const atualizarGraficos = (entradas, saidas, saldo) => {
    const despesas = bancoDeDados.filter(item => item.tipo === 'despesa');
    despesas.sort((a, b) => b.valor - a.valor); 

    const labelsBarras = despesas.map(item => item.descricao);
    const dadosBarras = despesas.map(item => item.valor);

    if (graficoBarrasInstancia) graficoBarrasInstancia.destroy();

    const ctxBarras = document.getElementById('graficoBarras').getContext('2d');
    graficoBarrasInstancia = new Chart(ctxBarras, {
        type: 'bar',
        data: {
            labels: labelsBarras,
            datasets: [{
                label: 'Valor (R$)',
                data: dadosBarras,
                backgroundColor: '#f38ba8', 
                borderRadius: 6
            }]
        },
        options: {
            plugins: { legend: { display: false } }, 
            scales: {
                y: { grid: { color: '#333333' } },
                x: { grid: { display: false } }
            }
        }
    });

    if (graficoPizzaInstancia) graficoPizzaInstancia.destroy();

    const ctxPizza = document.getElementById('graficoPizza').getContext('2d');
    graficoPizzaInstancia = new Chart(ctxPizza, {
        type: 'pie',
        data: {
            labels: ['Entradas', 'Saídas', 'Saldo'],
            datasets: [{
                data: [entradas, saidas, saldo],
                backgroundColor: ['#a6e3a1', '#f38ba8', '#89b4fa'], 
                borderWidth: 0 
            }]
        },
        options: {
            plugins: {
                legend: { position: 'bottom', labels: { color: '#c0caf5', padding: 20 } }
            }
        }
    });
};

const atualizarDashboard = () => {
    let somaEntrada = 0;
    let somaSaidas = 0;
    let somaInvestimentos = 0;

    for (let transacao of bancoDeDados){
        if (transacao.tipo === 'receita'){
            somaEntrada += transacao.valor;
        } else if (transacao.tipo === 'despesa'){
            somaSaidas += transacao.valor;
        } else if (transacao.tipo === 'investimento'){
            somaInvestimentos += transacao.valor;
        }
    }

    const saldoTotal = somaEntrada - somaSaidas - somaInvestimentos;

    displayEntradas.textContent = formatarMoeda(somaEntrada);
    displaySaidas.textContent = formatarMoeda(somaSaidas);
    displayTotal.textContent = formatarMoeda(saldoTotal);

    atualizarGraficos(somaEntrada, somaSaidas, saldoTotal);
};

const atualizarTabela = (dados = bancoDeDados) => {
    tabelaCorpo.innerHTML = '';

    for(let transacao of dados){
        const linha = document.createElement('tr');

        let classeCor = '';
        let sinal = '';

        if(transacao.tipo === 'receita'){
            classeCor = 'entrada';
            sinal = '+ ';
        } else if(transacao.tipo === 'despesa'){
            classeCor = 'saida';
            sinal = '- ';
        } else {
            classeCor = 'total';
            sinal = '- ';
        }

        linha.innerHTML = `
        <td>${transacao.descricao}</td>
        <td class="${classeCor}">${sinal}${formatarMoeda(transacao.valor)}</td>
        <td>${transacao.categoria}</td>
        <td>${transacao.data}</td>
        <td style="text-align: right;">
        <button class="btn-acao" onclick="editarTransacao(${transacao.id})" title="Editar">✏️</button>
        <button class="btn-acao" onclick="apagarTransacao(${transacao.id})" title="Apagar">🗑️</button>
    </td>
        `;

        tabelaCorpo.appendChild(linha);
    }
};

window.filtrarTabela = () => {
    const textoBuscado = document.getElementById('filtro-texto').value.toLowerCase();
    const tipoBuscado = document.getElementById('filtro-tipo-busca').value;

    const dadosFiltrados = bancoDeDados.filter(transacao => {
        const combinaTexto = transacao.descricao.toLowerCase().includes(textoBuscado) || 
                             transacao.categoria.toLowerCase().includes(textoBuscado);
        
        const combinaTipo = tipoBuscado === 'todos' || transacao.tipo === tipoBuscado;

        return combinaTexto && combinaTipo;
    });

    atualizarTabela(dadosFiltrados);
};

atualizarDashboard();
atualizarTabela();

const formulario = document.getElementById('form-transacao');
window.apagarTransacao = (id) => {
    bancoDeDados = bancoDeDados.filter(transacao => transacao.id !== id);
    
    localStorage.setItem('meuCaixaDB', JSON.stringify(bancoDeDados));
    atualizarDashboard();
    atualizarTabela();
};

let idEmEdicao = null;

window.editarTransacao = (id) => {
    const transacao = bancoDeDados.find(t => t.id === id);
    if (!transacao) return;

    idEmEdicao = id; 

    document.getElementById('descricao').value = transacao.descricao;
    document.getElementById('valor').value = transacao.valor.toString().replace('.', ',');
    document.getElementById('tipo').value = transacao.tipo;
    document.getElementById('categoria').value = transacao.categoria;
    document.getElementById('data').value = transacao.data; 

    document.querySelector('.btn-salvar').textContent = 'Atualizar';
};

formulario.addEventListener('submit', function(evento){
    evento.preventDefault();

    const descricaoInput = document.getElementById('descricao').value;
    
    let valorDigitado = document.getElementById('valor').value;
    valorDigitado = valorDigitado.replace(',', '.'); 
    const valorInput = Number(valorDigitado);
    
    const tipoInput = document.getElementById('tipo').value;
    const categoriaInput = document.getElementById('categoria').value;
    
    const dataInput = document.getElementById('data').value; 

    if (idEmEdicao !== null) {
        const index = bancoDeDados.findIndex(t => t.id === idEmEdicao);
        bancoDeDados[index] = {
            id: idEmEdicao,
            descricao: descricaoInput,
            valor: valorInput,
            tipo: tipoInput,
            categoria: categoriaInput,
            data: dataInput
        };
        
        idEmEdicao = null; 
        document.querySelector('.btn-salvar').textContent = 'Salvar';
    } else {
        const novaTransacao = {
            id: Date.now(), 
            descricao: descricaoInput,
            valor: valorInput,
            tipo: tipoInput,
            categoria: categoriaInput,
            data: dataInput
        };
        bancoDeDados.push(novaTransacao);
    }

    localStorage.setItem('meuCaixaDB', JSON.stringify(bancoDeDados));
    atualizarDashboard();
    atualizarTabela();
    formulario.reset();
});

document.getElementById('data').addEventListener('input', function(e) {
    let valor = e.target.value.replace(/\D/g, ''); 
    if (valor.length > 2) valor = valor.replace(/^(\d{2})(\d)/, '$1/$2');
    if (valor.length > 5) valor = valor.replace(/^(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
    e.target.value = valor;
});