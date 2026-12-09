
'use strict';

const $ = id => document.getElementById(id);

const fmt = n => n.toLocaleString('pt-BR');

const norm = s => s.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

let index = [];
let current = [];
let filtered = [];
let page = 0;
let group = null;
let request = 0;

const cache = new Map();

async function load(path) {
    const r = await fetch(path);
    if (!r.ok) {
        throw Error('Falha ao carregar dados (' + r.status + ')');
    }
    return r.json();
}

function metric(label, value) {
    const d = document.createElement('div');
    d.className = 'metric';
    d.append(label);

    const s = document.createElement('strong');
    s.textContent = value;

    d.append(s);
    return d;
}

function opts(id, values) {
    $(id).replaceChildren(
        ...values.map(v => new Option(v, v))
    );
}

function cities() {
    opts('cidade', index
        .filter(g => g.cargo === $('cargo').value)
        .map(g => g.city));
}

async function init() {
    try {
        index = await load('data/index.json');

        opts('cargo', [
            ...new Set(index.map(g => g.cargo))
        ]);

        cities();

        $('overview').replaceChildren(
            metric('Cargos', new Set(index.map(g => g.cargo)).size),
            metric('Inscrições', fmt(index.reduce((a,g) => a + g.total, 0))),
            metric('Com nota', fmt(index.reduce((a,g) => a + g.scored, 0)))
        );

        for (const id of ['cargo', 'cidade', 'buscar']) {
            $(id).disabled = false;
        }

        await consultar();

    } catch (e) {
        $('status').textContent = e.message;
    }
}

// Carregar classificação automaticamente

async function consultar() {

    const token = ++request;

    const g = index.find(g =>
        g.cargo === $('cargo').value &&
        g.city === $('cidade').value
    );

    if (!g) return;

    $('buscar').disabled = true;
    $('result').hidden = true;
    $('status').textContent = 'Carregando classificação...';

    try {

        const rows = cache.get(g.file) || await load(g.file);

        if (token !== request) return;

        if (
            rows.length !== g.total ||
            rows.filter(r => r[2] !== null).length !== g.scored
        ) {
            throw Error('Dados divergentes do índice');
        }

        cache.set(g.file, rows);

        current = rows;
        group = g;

        $('heading').textContent = g.cargo + ' · ' + g.city;

        $('stats').replaceChildren(
            metric('Inscritos', fmt(g.total)),
            metric('Com nota', fmt(g.scored)),
            metric('Sem nota', fmt(g.total - g.scored))
        );

        filter();

        $('status').textContent = 'Consulta concluída.';

    } catch (e) {

        if (token === request) {
            $('status').textContent = e.message;
        }

    } finally {

        if (token === request) {
            $('buscar').disabled = false;
        }

    }
}

// Pesquisa geral ou individual

function filter() {

    if (!group) return;

    const q = norm($('nome').value);

    filtered = current.filter(r =>
        norm(r[1]).includes(q)
    );

    page = 0;

    $('detail').replaceChildren();
    $('result').hidden = false;

    const tabela = $('rows').closest('table');
    const pager = $('page').closest('.pager');

    tabela.hidden = false;
    pager.hidden = false;

    if (q && filtered.length === 1) {

        const [pos, name, score, pdf] = filtered[0];

        const h = document.createElement('h3');
        h.textContent = name;

        const d = document.createElement('div');
        d.className = 'stats';

        d.append(

            metric('Classificação',
                pos === null ? 'Sem posição' : pos + 'º'),

            metric('Nota',
                score ?? 'Não publicada'),

            metric('À frente',
                pos === null ? '—' :
                fmt(current.filter(r =>
                    r[0] !== null && r[0] < pos
                ).length)),

            metric('Atrás (com nota)',
                pos === null ? '—' :
                fmt(current.filter(r =>
                    r[0] !== null && r[0] > pos
                ).length)),

            metric('Empatados',
                pos === null ? '—' :
                fmt(current.filter(r =>
                    r[0] === pos
                ).length - 1)),

            metric('Página do PDF', pdf)

        );

        const voltar = document.createElement('button');

        voltar.textContent = 'Voltar à classificação geral';
        voltar.type = 'button';
        voltar.style.marginTop = '20px';
        voltar.style.marginBottom = '15px';

        voltar.onclick = () => {
            $('nome').value = '';
            filter();
        };

        $('detail').append(h, d, voltar);

        tabela.hidden = true;
        pager.hidden = true;

        $('count').textContent = '';

        return;
    }

    render();
}

// Exibir classificação em páginas de 50 candidatos

function render() {

    $('count').textContent = filtered.length === 0
        ? 'Nenhum candidato encontrado.'
        : fmt(filtered.length) + ' registro(s) encontrado(s).';

    $('rows').replaceChildren(

        ...filtered
            .slice(page * 50, page * 50 + 50)
            .map(([pos, name, score, pdf]) => {

                const tr = document.createElement('tr');

                for (const v of [
                    pos === null ? 'Sem posição' : pos + 'º',
                    name,
                    score ?? 'Sem nota',
                    pdf
                ]) {
                    const td = document.createElement('td');
                    td.textContent = v;
                    tr.append(td);
                }

                return tr;
            })
    );

    const max = Math.max(
        1, Math.ceil(filtered.length / 50)
    );

    $('page').textContent = `Página ${page + 1} de ${max}`;

    $('prev').disabled = page === 0;
    $('next').disabled = page + 1 >= max;
}

// Eventos automáticos

$('cargo').onchange = () => {
    $('nome').value = '';
    cities();
    consultar();
};

$('cidade').onchange = () => {
    $('nome').value = '';
    consultar();
};

$('form').onsubmit = e => {
    e.preventDefault();
    consultar();
};

$('prev').onclick = () => {
    page--;
    render();
};

$('next').onclick = () => {
    page++;
    render();
};

init();
