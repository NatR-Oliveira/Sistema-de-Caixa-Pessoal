const bancoDeDados = [
    {id: 1, descricao: 'Salário', valor: '4500.00', tipo:'receitas', categoria:'Renda', data:'22/07/2026'},
    {id: 2, descricao: 'Ifood de Sexta', valor: '45.00', tipo:'despesa', categoria:'Alimentação', data:'19/07/2026'},
    {id: 3, descricao: 'Conta de Luz', valor: '120.00', tipo:'despesa', categoria:'Moradia', data:'20/07/2026'},
    {id: 4, descricao: 'Tesouro Direto', valor: '300.00', tipo:'Investimento', categoria:'Investimento', data:'21/07/2026'},
];

const displayEntradas = document.querySelector('.entrada .valor');
const displaySaidas = document.querySelector('.saida .valor');
const displayTotal = document.querySelector('total .valor');
const displayCorpo = document.querySelector('tbody');

const formatarMoeda = (valor) => {
    return valor.toLocaleString('pt-Br', {style : 'currency', currency: 'BRL'});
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
};

const atualizarTabela = () => {
    tabelaCorpo.innerHTML = '';

    for(let transacao of bancoDeDados){
        const linha = document.createElement('tr');

        let classeCor = '';
        let sinal = '';

    if(transacao.tipo === 'receita'){
        classeCor = 'entrada';
        sinal = '+ ';
    } else if(transacao.tipo === 'despesa'){
        classeCor = 'saida';
        sinal = '- ';
    }else{
        classeCor = 'total';
        sinal = '- ';
    }

    linha.innerHTML = `
    <td>${transacao.descricao}</td>
    <td class="${classeCor}">${sinal}${formatarMoeda(transacao.valor)}</td>
    <td>${transacao.categoria}</td>
    <td>${transacao.data}</td>
    `;

    tabelaCorpo.appendChild(linha);

    }
};

atualizarDashboard();
atualizarTabela();