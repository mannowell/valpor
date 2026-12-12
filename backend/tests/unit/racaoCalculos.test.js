const {
  calcularConsumoDiario,
  calcularMortesDia,
  calcularDiasRestantes,
  determinarNivelAlerta,
  calcularQuantidadePedido,
  preverSilo,
  simularDia
} = require('../../lib/racaoCalculos');

describe('racaoCalculos (módulo puro)', () => {
  it('consumo por fase com fator climático', () => {
    const lote = { quantidade_atual: 1000, fase_crescimento: 'crescimento1', temperatura: 25 };
    expect(calcularConsumoDiario(lote)).toBe(1500);
    expect(calcularConsumoDiario(lote, 30)).toBe(1650); // calor: +10%
    expect(calcularConsumoDiario(lote, 10)).toBe(1350); // frio: -10%
  });

  it('fase desconhecida devolve null, nunca um valor inventado', () => {
    expect(calcularConsumoDiario({ quantidade_atual: 10, fase_crescimento: 'x' })).toBeNull();
    expect(calcularMortesDia({ quantidade_atual: 10, fase_crescimento: 'x' })).toBeNull();
  });

  it('mortes estimadas por fase, limitadas ao lote', () => {
    expect(calcularMortesDia({ quantidade_atual: 1000, fase_crescimento: 'inicial' })).toBe(3);
    expect(calcularMortesDia({ quantidade_atual: 0, fase_crescimento: 'inicial' })).toBe(0);
  });

  it('dias restantes e níveis de alerta', () => {
    expect(calcularDiasRestantes(3000, 1500)).toBe(2);
    expect(calcularDiasRestantes(3000, 0)).toBeNull();
    expect(determinarNivelAlerta(1).nivel).toBe('CRITICO');
    expect(determinarNivelAlerta(3).nivel).toBe('ALERTA');
    expect(determinarNivelAlerta(10).nivel).toBe('NORMAL');
    expect(determinarNivelAlerta(null).nivel).toBe('SEM_PREVISAO');
  });

  it('pedido limitado ao espaço livre e arredondado a sacas de 50kg', () => {
    const silo = { capacidade_kg: 10000, racao_atual_kg: 9500 };
    const pedido = calcularQuantidadePedido(silo, 1500);
    expect(pedido.quantidade_kg).toBe(500);
    expect(pedido.quantidade_sacas).toBe(10);
  });

  it('preverSilo não muta silo nem lotes', () => {
    const silo = { id: 1, capacidade_kg: 12000, racao_atual_kg: 8500 };
    const lotes = [{ id: 'L1', silo_id: 1, quantidade_atual: 980, fase_crescimento: 'inicial', temperatura: 28 }];
    const copia = JSON.parse(JSON.stringify({ silo, lotes }));
    const previsao = preverSilo(silo, lotes);
    expect(previsao.consumo_diario_kg).toBe(1078);
    expect(previsao.dias_restantes).toBe(7);
    expect({ silo, lotes }).toEqual(copia);
  });

  it('simularDia é pura: não altera silos nem lotes', () => {
    const silos = [{ id: 1, racao_atual_kg: 8500 }];
    const lotes = [{ id: 'L1', silo_id: 1, quantidade_atual: 980, fase_crescimento: 'inicial', temperatura: 28 }];
    const copia = JSON.parse(JSON.stringify({ silos, lotes }));
    const sim = simularDia(silos, lotes);
    expect(sim.mortes_total).toBe(2);
    expect(sim.resultados[0].animais_restantes).toBe(978);
    expect({ silos, lotes }).toEqual(copia);
  });
});
