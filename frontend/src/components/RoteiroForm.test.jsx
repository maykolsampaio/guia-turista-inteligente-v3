import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import RoteiroForm from './RoteiroForm';

// Mock de geolocalização para testes limpos e determinísticos
vi.mock('../services/geolocation', () => ({
  detectarLocalizacaoNavegador: vi.fn().mockResolvedValue({
    cidade: 'Teresina',
    uf: 'PI',
    latitude: -5.09,
    longitude: -42.8,
  }),
  getSugestoesPorRaio: vi.fn().mockReturnValue([]),
  CATALOGO_DESTINOS_BRASIL: [],
  obterCoordenadasAproximadas: vi.fn().mockReturnValue({ lat: -5.09, lon: -42.8 }),
}));

describe('Componente Acessível RoteiroForm - Planejamento de Rotas (WCAG 2.1 AA)', () => {
  it('não deve exibir seletores de estilo de viagem no formulário de rota (delegado exclusivamente ao Chatbot IA)', async () => {
    await act(async () => {
      render(<RoteiroForm onSubmit={vi.fn()} />);
    });

    // Garante que os seletores de estilo de viagem foram removidos do formulário de rotas
    expect(screen.queryByRole('checkbox', { name: /perfil de viagem/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/estilos de viagem/i)).not.toBeInTheDocument();
  });

  it('deve submeter o formulário sem incluir estilo_viagem no payload', async () => {
    const handleSubmit = vi.fn();
    await act(async () => {
      render(<RoteiroForm onSubmit={handleSubmit} />);
    });

    const submitBtn = screen.getByRole('button', { name: /planejar viagem/i });
    await act(async () => {
      fireEvent.click(submitBtn);
    });

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    const payload = handleSubmit.mock.calls[0][0];
    expect(payload.estilo_viagem).toBeUndefined();
    expect(payload.estilos_viagem).toBeUndefined();
    expect(payload.origem_cidade).toBe('Teresina');
    expect(payload.destino_cidade).toBe('Juazeiro do Norte');
    expect(payload.dias_estadia).toBe(1);
    expect(payload.preferencia_rota).toBe('custo_beneficio');
  });

  it('não deve exibir opções manuais de critério de rota no formulário e envia preferencia_rota padrão', async () => {
    const handleSubmit = vi.fn();
    await act(async () => {
      render(<RoteiroForm onSubmit={handleSubmit} />);
    });

    // Garante ausência do seletor de rotas federais no formulário
    expect(screen.queryByRole('radio', { name: /mais rodovias federais/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: /melhor custo-benefício/i })).not.toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /planejar viagem/i });
    await act(async () => {
      fireEvent.click(submitBtn);
    });

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    const payload = handleSubmit.mock.calls[0][0];
    expect(payload.preferencia_rota).toBe('custo_beneficio');
  });

  it('deve renderizar o bloco de sugestões acima de 400 km e permitir selecionar um destino sugerido', async () => {
    const { getSugestoesPorRaio } = await import('../services/geolocation');
    getSugestoesPorRaio.mockReturnValueOnce([
      { destino: 'Juazeiro do Norte', destinoUf: 'CE', distanciaKm: 425, distanciaAprox: '425 km', tag: 'Cultura' },
      { destino: 'Canoa Quebrada', destinoUf: 'CE', distanciaKm: 453, distanciaAprox: '453 km', tag: 'Praias' },
    ]);

    await act(async () => {
      render(<RoteiroForm onSubmit={vi.fn()} />);
    });

    expect(screen.getByText(/sugestões \(acima de 400 km\):/i)).toBeInTheDocument();
    const btnCanoa = screen.getByRole('button', { name: /canoa quebrada/i });
    expect(btnCanoa).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(btnCanoa);
    });

    const inputDestino = screen.getByLabelText(/cidade de destino/i);
    expect(inputDestino.value).toBe('Canoa Quebrada');
  });

  it('deve renderizar os botões de dias de estadia sem duplicação de números', async () => {
    await act(async () => {
      render(<RoteiroForm onSubmit={vi.fn()} />);
    });

    const radioGroup = screen.getByRole('radiogroup', { name: /dias de estadia/i });
    expect(radioGroup).toBeInTheDocument();

    for (let d = 1; d <= 5; d++) {
      const btn = screen.getByRole('radio', { name: `${d} dia(s)` });
      expect(btn).toBeInTheDocument();
      expect(btn.textContent.trim()).toBe(`${d} dia(s)`);
      expect(btn.textContent).not.toContain(`${d} ${d}`);
    }
  });
});

