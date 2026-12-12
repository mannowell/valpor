'use strict';

/**
 * Cálculos puros de ração do Valpor (sem I/O, sem estado global).
 *
 * Extraído do server.js para ser testável e reutilizável — é este módulo
 * que foi fundido no suinos (apps/backend/racao e apps/web/src/server/services).
 *
 * As constantes são estimativas de maneio (kg/animal/dia por fase e taxa
 * diária de mortalidade por fase), não medições: servem para previsão e
 * alertas, e devem ser ajustadas à realidade de cada granja.
 */

const CONSUMO_POR_FASE = Object.freeze({
  inicial: 1.0,
  crescimento1: 1.5,
  crescimento2: 1.8,
  finalizacao: 2.0
});

const MORTALIDADE_POR_FASE = Object.freeze({
  inicial: 0.003,
  crescimento1: 0.002,
  crescimento2: 0.001,
  finalizacao: 0.0005
});

const FASES_VALIDAS = Object.freeze(Object.keys(CONSUMO_POR_FASE));

function faseValida(fase) {
  return FASES_VALIDAS.includes(fase);
}

/** Fator climático: calor aumenta o consumo estimado, frio reduz. */
function fatorClimatico(temperatura) {
  const temp = Number.isFinite(temperatura) ? temperatura : 25;
  if (temp > 25) return 1.1;
  if (temp < 15) return 0.9;
  return 1.0;
}

/**
 * Consumo diário estimado (kg) de um lote.
 * lote: { quantidade_atual, fase_crescimento, temperatura? }
 * Devolve null se a fase for desconhecida (nunca inventa um valor).
 */
function calcularConsumoDiario(lote, temperatura = null) {
  if (!lote || !faseValida(lote.fase_crescimento)) return null;
  const quantidade = Number(lote.quantidade_atual);
  if (!Number.isFinite(quantidade) || quantidade < 0) return null;
  const temp = temperatura !== null && temperatura !== undefined
    ? temperatura
    : lote.temperatura;
  return Math.round(quantidade * CONSUMO_POR_FASE[lote.fase_crescimento] * fatorClimatico(temp) * 1000) / 1000;
}

/** Mortes estimadas num dia para um lote (inteiro, nunca acima do lote). */
function calcularMortesDia(lote) {
  if (!lote || !faseValida(lote.fase_crescimento)) return null;
  const quantidade = Number(lote.quantidade_atual);
  if (!Number.isFinite(quantidade) || quantidade < 0) return null;
  const mortes = Math.floor(quantidade * MORTALIDADE_POR_FASE[lote.fase_crescimento]);
  return Math.min(mortes, quantidade);
}

/** Dias até a ração acabar; null se não houver consumo (sem previsão). */
function calcularDiasRestantes(racaoAtualKg, consumoDiarioKg) {
  if (!Number.isFinite(racaoAtualKg) || racaoAtualKg < 0) return null;
  if (!Number.isFinite(consumoDiarioKg) || consumoDiarioKg <= 0) return null;
  return Math.floor(racaoAtualKg / consumoDiarioKg);
}

function determinarNivelAlerta(dias) {
  if (dias === null || dias === undefined || !Number.isFinite(dias)) {
    return { nivel: 'SEM_PREVISAO', cor: '#95a5a6', prioridade: 6 };
  }
  if (dias <= 1) return { nivel: 'CRITICO', cor: '#e74c3c', prioridade: 1 };
  if (dias <= 2) return { nivel: 'URGENTE', cor: '#e67e22', prioridade: 2 };
  if (dias <= 3) return { nivel: 'ALERTA', cor: '#f1c40f', prioridade: 3 };
  if (dias <= 5) return { nivel: 'ATENCAO', cor: '#2ecc71', prioridade: 4 };
  return { nivel: 'NORMAL', cor: '#3498db', prioridade: 5 };
}

/**
 * Quantidade de pedido recomendada: cobre `diasCobertura` dias de consumo,
 * limitada ao espaço livre do silo e arredondada a sacas de 50 kg.
 */
function calcularQuantidadePedido(silo, consumoDiarioKg, diasCobertura = 2) {
  const capacidadeKg = Number(silo && silo.capacidade_kg) > 0
    ? Number(silo.capacidade_kg)
    : Number(silo && silo.capacidade_ton) * 1000;
  const racaoAtual = Number(silo && silo.racao_atual_kg);
  if (!Number.isFinite(capacidadeKg) || capacidadeKg <= 0) return null;
  if (!Number.isFinite(racaoAtual) || racaoAtual < 0) return null;
  if (!Number.isFinite(consumoDiarioKg) || consumoDiarioKg < 0) return null;

  const espacoDisponivel = Math.max(0, capacidadeKg - racaoAtual);
  const necessidade = consumoDiarioKg * diasCobertura;
  const pedidoKg = Math.min(espacoDisponivel, necessidade);
  const sacas = Math.ceil(pedidoKg / 50);

  return {
    quantidade_kg: sacas * 50,
    quantidade_sacas: sacas,
    espaco_apos_pedido: racaoAtual + sacas * 50
  };
}

/**
 * Previsão completa de um silo a partir dos lotes que dele se alimentam.
 * Não muta silo nem lotes.
 */
function preverSilo(silo, lotes, temperatura = null) {
  const consumos = (lotes || []).map((lote) => calcularConsumoDiario(lote, temperatura));
  if (consumos.some((c) => c === null)) return null;
  const consumoDiario = consumos.reduce((total, c) => total + c, 0);
  const diasRestantes = calcularDiasRestantes(Number(silo.racao_atual_kg), consumoDiario);
  const alerta = determinarNivelAlerta(diasRestantes);
  return {
    consumo_diario_kg: Math.round(consumoDiario),
    dias_restantes: diasRestantes,
    nivel_alerta: alerta.nivel,
    cor_alerta: alerta.cor,
    prioridade: alerta.prioridade,
    pedido_recomendado: calcularQuantidadePedido(silo, consumoDiario)
  };
}

/**
 * Simulação pura da passagem de 1 dia: devolve o que aconteceria
 * (consumo, mortes estimadas, ração restante) SEM alterar os dados.
 */
function simularDia(silos, lotes) {
  const resultados = [];
  let consumoTotal = 0;
  let mortesTotal = 0;

  for (const silo of silos || []) {
    let racaoRestante = Number(silo.racao_atual_kg);
    const lotesSilo = (lotes || []).filter((l) => l.silo_id === silo.id);
    for (const lote of lotesSilo) {
      const mortesDia = calcularMortesDia(lote);
      const consumoDia = calcularConsumoDiario(lote);
      if (mortesDia === null || consumoDia === null) return null;
      mortesTotal += mortesDia;
      consumoTotal += consumoDia;
      racaoRestante = Math.max(0, racaoRestante - consumoDia);
      resultados.push({
        lote: lote.id,
        silo: silo.id,
        mortes_dia: mortesDia,
        consumo_dia: Math.round(consumoDia),
        animais_restantes: lote.quantidade_atual - mortesDia,
        racao_restante: Math.round(racaoRestante),
        fase: lote.fase_crescimento
      });
    }
  }

  return {
    consumo_total: Math.round(consumoTotal),
    mortes_total: mortesTotal,
    resultados
  };
}

module.exports = {
  CONSUMO_POR_FASE,
  MORTALIDADE_POR_FASE,
  FASES_VALIDAS,
  faseValida,
  fatorClimatico,
  calcularConsumoDiario,
  calcularMortesDia,
  calcularDiasRestantes,
  determinarNivelAlerta,
  calcularQuantidadePedido,
  preverSilo,
  simularDia
};
