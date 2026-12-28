(function() {
  'use strict';

  const ROTAS = ATLAS_BRASILEIRAO_2026_ROUTE_LAYERS.map(layer => layer.id);
  const BRABAS = document.body.dataset.section === 'brabas';
  const CAMADAS = BRABAS
    ? { jogos: 'brabas_estadios_estatisticas_unificadas', casas: 'brabas_corinthians_localizacoes', paises: 'brabas_paises_visitados_feminino', libertadores: 'brabas_libertadores_2026' }
    : { jogos: 'estadios_estatisticas_unificadas', casas: 'estadios_corinthians_localizacoes', paises: 'paises_visitados_masculino' };
  const PERGUNTAS = BRABAS ? [
    { id: 'jogos', texto: 'Onde as Brabas já jogaram?', curto: 'Onde já jogaram?', camadas: [CAMADAS.jogos], itens: itensJogos, unidade: ['estádio', 'estádios'] },
    { id: 'casas', texto: 'Em que casas do clube jogaram?', curto: 'As casas do clube', camadas: [CAMADAS.casas], itens: itensCasas, unidade: ['casa', 'casas'] },
    { id: 'paises', texto: 'Que países as Brabas visitaram?', curto: 'Países', camadas: [CAMADAS.paises, CAMADAS.jogos], itens: itensPaises, unidade: ['país', 'países'] },
    { id: 'libertadores', texto: 'Quem jogou a Libertadores 2026?', curto: 'Libertadores 2026', camadas: [CAMADAS.libertadores], itens: itensLibertadores, unidade: ['time', 'times'] }
  ] : [
    { id: 'jogos', texto: 'Onde o Corinthians já jogou?', curto: 'Onde já jogou?', camadas: ['estadios_estatisticas_unificadas'], itens: itensJogos, unidade: ['estádio', 'estádios'] },
    { id: 'casas', texto: 'Quais foram as casas do clube?', curto: 'As casas do clube', camadas: ['estadios_corinthians_localizacoes'], itens: itensCasas, unidade: ['casa', 'casas'] },
    { id: 'paises', texto: 'Que países o time visitou?', curto: 'Países', camadas: ['paises_visitados_masculino', 'estadios_estatisticas_unificadas'], itens: itensPaises, unidade: ['país', 'países'] },
    { id: 'viagens', texto: 'Quanto o time viaja em 2026?', curto: 'Viagens de 2026', camadas: ROTAS, itens: itensViagens, unidade: ['viagem', 'viagens'] },
    { id: 'fiel', texto: 'Onde a Fiel está no mundo?', curto: 'Fiel no mundo', camadas: ['fiel_pelo_mundo'], itens: itensFiel, unidade: ['núcleo', 'núcleos'] }
  ];
  const LUGARES = [
    { id: 'pg', nomes: ['PONTEGRANDE'] },
    { id: 'psj', nomes: ['PARQUESAOJORGE', 'FAZENDINHA', 'ALFREDOSCHURIG'] },
    { id: 'pac', nomes: ['PACAEMBU'] },
    { id: 'nq', nomes: ['NEOQUIMICAARENA', 'ARENACORINTHIANS'] },
    { id: 'mar', nomes: ['MARACANA'] },
    { id: 'mor', nomes: ['MORUMBI'] }
  ];
  const PAISES_POR_NOME = { PARAGUAI: 'PRY', EQUADOR: 'ECU', ARGENTINA: 'ARG' };
  const SIGLAS = { BRA: 'BR', JPN: 'JP', FRA: 'FR', BEL: 'BE', NLD: 'NL', CHE: 'CH', GRC: 'GR', TTO: 'TT' };
  const HOMONIMOS = /PRUDENTE|PEQUENO/;

  const el = id => document.getElementById(id);
  const celular = () => window.innerWidth <= 820;
  const numero = value => Number(value || 0).toLocaleString('pt-BR');
  const simples = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const legivel = texto => texto.length > 4 && texto === texto.toUpperCase()
    ? texto.toLowerCase().replace(/(?<![^\s(])(?!(?:d[aeo]s?|e)\s)[^\s(]/g, letra => letra.toUpperCase())
    : texto;
  const nomeEstadio = p => {
    const nome = String(p.NOME_ATUAL || p.ESTADIO || p['ESTÁDIO'] || p.Name || 'Estádio').trim();
    return BRABAS ? legivel(nome) : nome;
  };

  let atlas;
  let atual = null;
  let itens = [];
  let selecionado = null;
  let anel = null;
  let historias = {};
  let pedido = 0;

  function lugarDoEstadio(props) {
    const nomes = [nomeEstadio(props), props.ESTADIO, props['ESTÁDIO'], props.NOME_OFICIAL].map(normalizarNomeEstadio);
    if (nomes.some(nome => HOMONIMOS.test(nome))) return null;
    return LUGARES.find(lugar => nomes.some(nome => lugar.nomes.some(alias => nome.includes(alias)))) || null;
  }

  function cidadeEstado(p) {
    const [cidade, estado] = [p.CIDADE, p.ESTADO].map(valor => {
      const texto = String(valor || '').trim();
      return texto.length > 3 && texto === texto.toUpperCase()
        ? texto.toLowerCase().replace(/(^|\s)(?!d[aeo]s?\s)\S/g, letra => letra.toUpperCase())
        : texto;
    });
    return [cidade, estado === cidade ? '' : estado].filter(Boolean).join(', ');
  }

  function pontoDe(feature) {
    const c = feature.geometry && feature.geometry.type === 'Point' && feature.geometry.coordinates;
    return c ? L.latLng(c[1], c[0]) : null;
  }

  function itemEstadio(feature, abrir) {
    const p = feature.properties;
    return {
      chave: p,
      nome: nomeEstadio(p),
      detalhe: cidadeEstado(p),
      busca: [p.CIDADE, p.ESTADO, p['PAÍS'], p.NOME_ANTIGO_1, p.NOME_ANTIGO_2, p.NOMES_ALTERNATIVOS].join(' '),
      jogos: Number(p.TOTAL_JOGOS) || 0,
      ponto: pontoDe(feature),
      abrir: () => abrir(p)
    };
  }

  function itensJogos() {
    const camada = atlas.camada(CAMADAS.jogos);
    if (!camada) return [];
    let visiveis = null;
    if (atlas.competicaoAtiva() !== 'todas') {
      visiveis = new Set();
      camada.leafletLayer.eachLayer(marker => {
        if (!marker.options.atlasFilterHidden) visiveis.add(chavePonto(marker.getLatLng()));
      });
    }
    return camada.data.features
      .filter(f => pontoDe(f) && Number(f.properties.TOTAL_JOGOS) > 0)
      .filter(f => !visiveis || visiveis.has(chavePonto(pontoDe(f))))
      .map(f => itemEstadio(f, atlas.abrirEstadio))
      .sort((a, b) => b.jogos - a.jogos || a.nome.localeCompare(b.nome, 'pt-BR'))
      .map(item => ({ ...item, valor: visiveis ? '' : `${numero(item.jogos)} ${item.jogos === 1 ? 'jogo' : 'jogos'}` }));
  }

  function chavePonto(latlng) {
    return `${latlng.lat.toFixed(5)},${latlng.lng.toFixed(5)}`;
  }

  function epoca(item) {
    const nome = normalizarNomeEstadio(item.nome);
    return ESTADIOS_CORINTHIANS_HISTORICOS.findIndex(nomes => nomes.some(alias => nome.includes(normalizarNomeEstadio(alias))));
  }

  function itensCasas() {
    const camada = atlas.camada(CAMADAS.casas);
    if (!camada) return [];
    return camada.data.features
      .filter(pontoDe)
      .map(f => itemEstadio(f, atlas.abrirEstadio))
      .sort((a, b) => epoca(a) - epoca(b))
      .map(item => ({ ...item, valor: item.jogos ? `${numero(item.jogos)} jogos` : '' }));
  }

  async function itensPaises() {
    const camada = atlas.camada(CAMADAS.paises);
    const partidas = await atlas.carregarPartidas();
    const codigos = new Map(Object.entries(SIGLAS));
    (camada ? camada.data.features : []).forEach(f => codigos.set(f.properties.ADM0_A3, f.properties.ISO_A2));
    const nomes = new Intl.DisplayNames(['pt-BR'], { type: 'region' });
    const paises = new Map();
    partidas.forEach(f => {
      const codigo = f.properties.PAIS_ISO3 || PAISES_POR_NOME[String(f.properties.PAIS_FONTE || '').toUpperCase()];
      const nome = codigos.has(codigo) ? nomes.of(codigos.get(codigo)) : f.properties.PAIS_FONTE;
      if (!nome || nome === 'Brasil') return;
      if (!paises.has(nome)) paises.set(nome, { jogos: [], limites: L.latLngBounds([]) });
      const pais = paises.get(nome);
      pais.jogos.push(f.properties);
      const ponto = pontoDe(f);
      if (ponto) pais.limites.extend(ponto);
    });
    return [...paises].map(([nome, pais]) => {
      return {
        chave: nome, nome, detalhe: '', busca: '', jogos: pais.jogos.length,
        valor: `${pais.jogos.length} ${pais.jogos.length === 1 ? 'jogo' : 'jogos'}`,
        limites: pais.limites,
        abrir: () => abrirFicha('País', nome, fichaPais(pais.jogos))
      };
    }).sort((a, b) => b.jogos - a.jogos || a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  function itensViagens() {
    return ROTAS.map(id => atlas.camada(id)).filter(Boolean).map(camada => {
      const p = camada.data.features[0].properties;
      const km = Number(p.distancia_km);
      return {
        chave: camada.config.id,
        nome: p.estadio || camada.config.nome,
        detalhe: [p.clube, [p.cidade, p.estado].filter(Boolean).join(', ')].filter(Boolean).join(' · '),
        busca: camada.config.nome,
        ordem: km || 0,
        valor: km ? `${numero(Math.round(km))} km` : '',
        limites: camada.leafletLayer.getBounds(),
        abrir: () => abrirFicha('Viagem de 2026', p.estadio || camada.config.nome, fichaViagem(p, camada.config, km))
      };
    }).sort((a, b) => b.ordem - a.ordem);
  }

  function itensFiel() {
    const camada = atlas.camada('fiel_pelo_mundo');
    if (!camada) return [];
    return camada.data.features.map(f => ({
      chave: f.properties,
      nome: f.properties.nome,
      detalhe: f.properties.continente || '',
      busca: '',
      valor: '',
      ponto: pontoDe(f),
      abrir: () => abrirFicha('Fiel no mundo', f.properties.nome, fichaFiel(f.properties))
    })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  async function itensLibertadores() {
    const camada = atlas.camada(CAMADAS.libertadores);
    if (!camada) return [];
    const partidas = (await atlas.carregarPartidas()).map(f => f.properties)
      .filter(j => /libertadores.*2026/i.test(j['COMPETIÇÃO'] || ''));
    return camada.data.features.map(f => {
      const p = f.properties;
      return {
        chave: p,
        nome: p.Time,
        detalhe: `Grupo ${p.Grupo} · ${[p.Cidade, p.País].filter(Boolean).join(', ')}`,
        busca: p['Estádio'],
        valor: '',
        ponto: pontoDe(f),
        abrir: () => abrirFicha('Libertadores 2026', p.Time, fichaTime(p, partidas))
      };
    }).sort((a, b) => a.chave.Grupo.localeCompare(b.chave.Grupo) || (b.nome === 'Corinthians') - (a.nome === 'Corinthians') || a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  function fichaTime(p, partidas) {
    const nome = normalizarNomeEstadio(p.Time.replace(/ FC$/, ''));
    const proprias = nome === 'CORINTHIANS';
    const jogos = proprias ? partidas : partidas.filter(j => normalizarNomeEstadio(j['ADVERSÁRIO']).includes(nome));
    const linhas = [paragrafo(`Grupo ${p.Grupo}. Estádio do time: ${p['Estádio']}, em ${[p.Cidade, p.País].filter(Boolean).join(', ')}.`)];
    if (!jogos.length) return [...linhas, paragrafo('O mapa não registra jogo contra as Brabas nesta edição.')];
    return [...linhas, no('strong', '', proprias ? 'Jogos das Brabas' : 'Contra as Brabas'), listaJogos(jogos)];
  }

  function no(tag, classe, texto) {
    const node = document.createElement(tag);
    if (classe) node.className = classe;
    if (texto !== undefined) node.textContent = texto;
    return node;
  }

  function paragrafo(texto) {
    return no('p', 'ficha-texto', texto);
  }

  function fichaPais(jogos) {
    const total = resultado => jogos.filter(j => j.RESULTADO === resultado).length;
    const bloco = no('div', 'estadio-metrics-bar');
    [[jogos.length, 'jogos'], [total('VITÓRIA'), 'vitórias'], [total('EMPATE'), 'empates'], [total('DERROTA'), 'derrotas']].forEach(([valor, rotulo]) => {
      const m = no('div', 'metric');
      m.append(no('span', 'm-val', numero(valor)), no('span', 'm-lbl', rotulo));
      bloco.append(m);
    });
    return [bloco, listaJogos(jogos)];
  }

  function listaJogos(jogos) {
    const lista = no('ol', 'ficha-jogos');
    [...jogos].sort((a, b) => String(b.DATA || '').localeCompare(String(a.DATA || ''))).forEach(j => {
      const linha = no('li');
      const placar = j.PLACAR && j.PLACAR !== 'ND' ? ` ${j.PLACAR} ` : ' x ';
      linha.append(no('span', '', formatarDataJogo(j.DATA)), no('strong', '', `${j['TIME MANDANTE'] || ''}${placar}${j['TIME VISITANTE'] || ''}`), no('small', '', [j['ESTÁDIO'], j['COMPETIÇÃO']].filter(Boolean).join(' · ')));
      lista.append(linha);
    });
    return lista;
  }

  function fichaViagem(p, config, km) {
    const linhas = [paragrafo(`Jogo contra ${p.clube || 'adversário a confirmar'}${p.cidade ? `, em ${p.cidade}` : ''}.`)];
    if (km) linhas.push(paragrafo(`${numero(Math.round(km))} km de estrada, só de ida, a partir do Parque São Jorge.`));
    if (config.dataJogo) linhas.push(paragrafo(`Data: ${formatarDataJogo(config.dataJogo)}.`));
    if (config.projectedRoute) linhas.push(paragrafo('Data e estádio sujeitos à confirmação oficial.'));
    return linhas;
  }

  function fichaFiel(p) {
    const linhas = [paragrafo(`Núcleo da Fiel na região: ${p.continente || 'não informada'}.`)];
    if (/^https:\/\/www\.instagram\.com\//.test(p.instagram || '')) {
      const link = no('a', 'painel-botao', 'Ver no Instagram');
      link.href = p.instagram;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      linhas.push(link);
    }
    return linhas;
  }

  function abrirFicha(rotulo, titulo, conteudo) {
    const painel = el('attr-panel');
    painel.classList.remove('history-view', 'com-partidas');
    painel.classList.add('ficha-simples');
    painel.querySelector('.attr-tag').textContent = rotulo;
    const buscaFicha = painel.querySelector('.attr-search-box');
    if (buscaFicha) buscaFicha.style.display = 'none';
    el('attr-layer-name').textContent = titulo;
    el('attr-body').replaceChildren(...conteudo);
    el('attr-body').scrollTop = 0;
    el('ficha-acoes').hidden = true;
    painel.style.display = 'flex';
    document.body.classList.add('ficha-aberta');
  }

  function aoAbrirFicha(event) {
    const { tipo, props } = event.detail;
    const painel = el('attr-panel');
    const estadio = tipo === 'estatisticas' || tipo === 'historia';
    document.body.classList.toggle('ficha-aberta', tipo !== 'fechada');
    painel.classList.remove('com-partidas', 'ficha-simples');
    el('ficha-acoes').hidden = !estadio;
    if (tipo === 'fechada') {
      marcar(null);
      return;
    }
    mostrarPartidas(false);
    if (!estadio) return;

    document.body.classList.remove('lista-aberta');
    const lugar = lugarDoEstadio(props);
    const link = el('ficha-historias');
    const total = lugar && historias[lugar.id];
    link.hidden = !total;
    if (total) {
      link.href = `/enciclopedia/?lugar=${lugar.id}`;
      link.textContent = `Histórias daqui (${total})`;
      link.onclick = () => window.parent.history.replaceState(window.parent.history.state, '', `/sccp-principal/?local=${lugar.id}`);
    }
    const item = itens.find(i => i.chave === props) || itens.find(i => i.nome === nomeEstadio(props));
    const lat = Number(props.LATITUDE);
    const lng = Number(props.LONGITUDE);
    marcar(item, (item && item.ponto) || (lat && lng ? L.latLng(lat, lng) : null));
  }

  function mostrarPartidas(aberto) {
    el('attr-panel').classList.toggle('com-partidas', aberto);
    el('ficha-partidas').setAttribute('aria-expanded', String(aberto));
    el('ficha-partidas').textContent = aberto ? 'Fechar partidas' : 'Ver partidas';
  }

  function marcar(item, ponto) {
    selecionado = item ? item.chave : null;
    if (anel) anel.remove();
    anel = null;
    document.querySelectorAll('#painel-itens button').forEach((botao, i) => {
      botao.setAttribute('aria-current', String(Boolean(item) && botao.dataset.nome === item.nome && mostrados[i] === item));
    });
    if (!ponto) return;
    anel = L.circleMarker(ponto, { radius: 19, color: document.body.dataset.theme === 'light' ? '#09090b' : '#ffffff', weight: 3, fill: false, interactive: false }).addTo(atlas.map);
    const tamanho = atlas.map.getSize();
    const p = atlas.map.latLngToContainerPoint(ponto);
    const alvo = celular() ? L.point(tamanho.x / 2, Math.max(190, tamanho.y * 0.32)) : L.point((tamanho.x - 370) / 2, tamanho.y / 2);
    const coberto = celular() ? p.y > tamanho.y * 0.5 || p.y < 140 || p.x < 20 || p.x > tamanho.x - 20 : p.x > tamanho.x - 400 || p.x < 30 || p.y < 30 || p.y > tamanho.y - 30;
    if (coberto) atlas.map.panBy(p.subtract(alvo), { animate: false });
  }

  let mostrados = [];
  function desenharLista() {
    const termo = simples(el('painel-busca').value.trim());
    mostrados = itens.filter(i => !termo || simples(`${i.nome} ${i.detalhe} ${i.busca}`).includes(termo));
    const lista = el('painel-itens');
    lista.replaceChildren(...mostrados.map(item => {
      const li = no('li');
      const botao = no('button');
      botao.type = 'button';
      botao.dataset.nome = item.nome;
      botao.setAttribute('aria-current', String(item.chave === selecionado));
      const texto = no('span', 'item-texto');
      texto.append(no('strong', '', item.nome));
      if (item.detalhe) texto.append(no('small', '', item.detalhe));
      botao.append(texto);
      if (item.valor) botao.append(no('span', 'item-valor', item.valor));
      botao.onclick = () => abrirItem(item);
      li.append(botao);
      return li;
    }));
    const n = mostrados.length;
    const [um, varios] = atual ? atual.unidade : ['local', 'locais'];
    el('painel-total').textContent = !n && termo ? 'Nada com esse nome nesta pergunta.' : `${numero(n)} ${n === 1 ? um : varios}`;
    el('painel-ver-lista').textContent = `Ver lista (${numero(n)})`;
  }

  function abrirItem(item) {
    document.body.classList.remove('lista-aberta');
    if (item.ponto) {
      atlas.map.setView(item.ponto, Math.max(atlas.map.getZoom(), ['fiel', 'libertadores'].includes(atual.id) ? 6 : 11), { animate: false });
    } else if (item.limites && item.limites.isValid()) {
      atlas.map.fitBounds(item.limites, enquadramento(8));
    }
    item.abrir();
    marcar(item, item.ponto || null);
  }

  function enquadramento(maxZoom) {
    return celular()
      ? { paddingTopLeft: [30, 140], paddingBottomRight: [30, 260], maxZoom, animate: false }
      : { paddingTopLeft: [60, 60], paddingBottomRight: [390, 60], maxZoom, animate: false };
  }

  function enquadrar(pergunta) {
    const map = atlas.map;
    if (pergunta.id === 'jogos') {
      if (BRABAS) map.setView([-22.6, -47.6], celular() ? 6 : 7, { animate: false });
      else map.setView([celular() ? -21 : -20.5, -47.5], celular() ? 5 : 5.5, { animate: false });
      return;
    }
    if (pergunta.id === 'paises') {
      map.setView([10, -35], celular() ? 1.6 : 2.6, { animate: false });
      return;
    }
    const limites = L.latLngBounds([]);
    itens.forEach(i => i.ponto ? limites.extend(i.ponto) : i.limites && i.limites.isValid() && limites.extend(i.limites));
    if (limites.isValid()) map.fitBounds(limites, celular() ? { paddingTopLeft: [40, 150], paddingBottomRight: [40, 80], maxZoom: 13, animate: false } : { padding: [70, 70], maxZoom: 13, animate: false });
  }

  async function escolher(pergunta, { manterVista = false } = {}) {
    const meu = ++pedido;
    atual = pergunta;
    fecharFicha();
    el('painel-busca').value = '';
    document.querySelectorAll('#perguntas button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pergunta === pergunta.id)));
    el('painel-filtro').hidden = pergunta.id !== 'jogos';
    el('legenda-tamanho').hidden = !['jogos', 'casas', 'paises'].includes(pergunta.id);
    itens = [];
    el('painel-itens').replaceChildren();
    el('painel-total').textContent = 'Carregando locais...';
    if (pergunta.id !== 'jogos' && atlas.competicaoAtiva() !== 'todas') {
      el('filter-comp').value = 'todas';
      el('filter-comp').dispatchEvent(new Event('change'));
    }
    try {
      await atlas.definirCamadas(pergunta.camadas);
      const novos = await pergunta.itens();
      if (meu !== pedido) return;
      itens = novos;
      desenharLista();
      if (!manterVista) enquadrar(pergunta);
    } catch (error) {
      if (meu === pedido) el('painel-total').textContent = 'Não foi possível carregar os locais. Escolha a pergunta de novo.';
      console.warn('Aviso ao abrir a pergunta:', error.message);
    }
  }

  function fecharFicha() {
    if (el('attr-panel').style.display !== 'none') el('attr-close-btn').click();
    marcar(null);
  }

  async function abrirLugar(id) {
    const lugar = LUGARES.find(l => l.id === id);
    if (!lugar) return false;
    await escolher(PERGUNTAS[['mar', 'mor'].includes(id) ? 0 : 1], { manterVista: true });
    const item = itens.filter(i => lugarDoEstadio(i.chave) === lugar).sort((a, b) => b.jogos - a.jogos)[0];
    if (!item) return false;
    abrirItem(item);
    return true;
  }

  async function abrirEstadioPorNome(nome) {
    await escolher(PERGUNTAS[0], { manterVista: true });
    const procurado = normalizarNomeEstadio(nome);
    const item = itens.find(i => normalizarNomeEstadio(i.nome) === procurado)
      || itens.find(i => String(i.chave.NOMES_ALTERNATIVOS || '').split('|').some(n => normalizarNomeEstadio(n) === procurado));
    if (item) abrirItem(item);
    return Boolean(item);
  }

  function montar() {
    el('perguntas').replaceChildren(...PERGUNTAS.map(p => {
      const botao = no('button', 'painel-botao');
      botao.type = 'button';
      botao.dataset.pergunta = p.id;
      botao.setAttribute('aria-pressed', 'false');
      botao.append(no('span', 'so-computador', p.texto), no('span', 'so-celular', p.curto));
      botao.onclick = () => {
        document.body.classList.remove('lista-aberta');
        escolher(p);
      };
      return botao;
    }));
    el('painel-busca').addEventListener('input', () => {
      if (celular()) document.body.classList.toggle('lista-aberta', Boolean(el('painel-busca').value));
      desenharLista();
    });
    el('painel-ver-lista').onclick = () => document.body.classList.add('lista-aberta');
    el('painel-voltar').onclick = () => {
      document.body.classList.remove('lista-aberta');
      el('painel-busca').value = '';
      desenharLista();
    };
    el('ficha-partidas').onclick = () => mostrarPartidas(!el('attr-panel').classList.contains('com-partidas'));
    document.addEventListener('atlas:ficha', aoAbrirFicha);
    document.addEventListener('atlas:time', event => {
      const item = itens.find(i => i.chave === event.detail);
      if (item) {
        item.abrir();
        marcar(item, item.ponto);
      } else {
        abrirFicha('Libertadores 2026', event.detail.Time, fichaTime(event.detail, []).slice(0, 1));
      }
    });
    document.addEventListener('atlas:filtro', () => {
      if (!atual || atual.id !== 'jogos' || !itens.length) return;
      itens = itensJogos();
      desenharLista();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && document.body.classList.contains('ficha-aberta')) fecharFicha();
    });
  }

  document.addEventListener('atlas:mapa-criado', async () => {
    atlas = window.AtlasMapa;
    montar();
    if (obterShareIdSolicitado() || obterSubgrupoShareIdSolicitado()) {
      el('painel-filtro').hidden = true;
      el('painel-total').textContent = 'Camada aberta por um link. Escolha uma pergunta para ver a lista.';
      el('painel-ver-lista').hidden = true;
      document.getElementById('perguntas').addEventListener('click', () => { el('painel-ver-lista').hidden = false; }, { once: true });
      return;
    }
    await Promise.resolve();
    const parametros = new URLSearchParams(window.location.search);
    const lugar = parametros.get('local');
    const estadio = parametros.get('estadio');
    if (lugar && await abrirLugar(lugar)) return;
    if (estadio && await abrirEstadioPorNome(estadio)) return;
    escolher(PERGUNTAS[0]);
  });
})();
