import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HistoricoViagens from './HistoricoViagens';

describe('Componente Acessível HistoricoViagens (WCAG 2.1 AA)', () => {
  const mockViagens = [
    {
      id: 'viagem-1',
      origem: 'São Paulo, SP',
      destino: 'Rio de Janeiro, RJ',
      criado_em: '2026-10-19T10:00:00Z',
      percurso: { distancia: '430 km' },
      clima: { temperatura: '25°C', condicao: 'Ensolarado' },
    },
    {
      id: 'viagem-2',
      origem: 'Curitiba, PR',
      destino: 'Florianópolis, SC',
      criado_em: '2026-10-18T14:30:00Z',
      percurso: { distancia: '300 km' },
      clima: { temperatura: '22°C', condicao: 'Nublado' },
    },
  ];

  it('não deve exibir botão de atualizar no cabeçalho do histórico', () => {
    render(
      <HistoricoViagens
        viagens={mockViagens}
        onSelectViagem={vi.fn()}
        onExcluirViagem={vi.fn()}
      />
    );

    // O título deve estar presente
    expect(screen.getByRole('heading', { name: /Viagens Salvas/i })).toBeInTheDocument();
    expect(screen.getByText('Histórico de viagens salvas')).toBeInTheDocument();

    // O botão Atualizar NÃO deve existir
    const botaoAtualizar = screen.queryByRole('button', { name: /recarregar histórico/i });
    expect(botaoAtualizar).toBeNull();
    expect(screen.queryByText(/Atualizar/i)).toBeNull();
  });

  it('deve exibir mensagem amigável quando a lista de viagens estiver vazia', () => {
    render(
      <HistoricoViagens
        viagens={[]}
        onSelectViagem={vi.fn()}
      />
    );

    expect(screen.getByText(/Nenhuma viagem registrada ainda/i)).toBeInTheDocument();
  });

  it('deve acionar onSelectViagem ao clicar no card de uma viagem salva', () => {
    const handleSelect = vi.fn();
    render(
      <HistoricoViagens
        viagens={mockViagens}
        onSelectViagem={handleSelect}
      />
    );

    const cardViagem = screen.getByRole('button', {
      name: /Carregar roteiro de São Paulo, SP para Rio de Janeiro, RJ/i,
    });
    fireEvent.click(cardViagem);

    expect(handleSelect).toHaveBeenCalledTimes(1);
    expect(handleSelect).toHaveBeenCalledWith(mockViagens[0]);
  });

  it('deve acionar onExcluirViagem ao clicar no botão de excluir item do histórico', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const handleExcluir = vi.fn();
    render(
      <HistoricoViagens
        viagens={mockViagens}
        onSelectViagem={vi.fn()}
        onExcluirViagem={handleExcluir}
      />
    );

    const btnExcluir = screen.getByRole('button', {
      name: /Excluir viagem de São Paulo, SP para Rio de Janeiro, RJ/i,
    });
    fireEvent.click(btnExcluir);

    expect(handleExcluir).toHaveBeenCalledTimes(1);
    expect(handleExcluir).toHaveBeenCalledWith(mockViagens[0]);
  });

  describe('Paginação de Viagens Salvas (5 viagens mais recentes por página)', () => {
    const criarMockViagens = (quantidade) => {
      return Array.from({ length: quantidade }, (_, index) => {
        const num = index + 1;
        // Data decrescente: o item 1 é o mais recente
        const date = new Date(2026, 9, 20, 12, 0, 0);
        date.setHours(date.getHours() - index);
        return {
          id: `viagem-${num}`,
          origem: `Origem ${num}`,
          destino: `Destino ${num}`,
          criado_em: date.toISOString(),
          percurso: { distancia: `${num * 50} km`, duracao: `${num}h` },
          clima: { temperatura: '25°C', icone: '☀️' },
        };
      });
    };

    it('deve exibir apenas as 5 viagens mais recentes na página 1 e renderizar a paginação quando houver mais de 5', () => {
      const oitoViagens = criarMockViagens(8);
      render(
        <HistoricoViagens
          viagens={oitoViagens}
          onSelectViagem={vi.fn()}
        />
      );

      // Itens 1 a 5 devem estar visíveis
      for (let i = 1; i <= 5; i++) {
        expect(screen.getByText(new RegExp(`Origem ${i} ➔ Destino ${i}`, 'i'))).toBeInTheDocument();
      }

      // Itens 6 a 8 não devem estar na página 1
      for (let i = 6; i <= 8; i++) {
        expect(screen.queryByText(new RegExp(`Origem ${i} ➔ Destino ${i}`, 'i'))).toBeNull();
      }

      // Controles de paginação presentes
      expect(screen.getByRole('navigation', { name: /Paginação do histórico de viagens/i })).toBeInTheDocument();
      const btnAnterior = screen.getByRole('button', { name: /Página anterior/i });
      const btnProxima = screen.getByRole('button', { name: /Próxima página/i });

      expect(btnAnterior).toBeDisabled();
      expect(btnProxima).not.toBeDisabled();

      // Botão da página 1 ativo
      const btnPagina1 = screen.getByRole('button', { name: /Ir para a página 1/i });
      expect(btnPagina1).toHaveAttribute('aria-current', 'page');
    });

    it('deve navegar para a página 2 ao clicar no botão da página 2 ou no botão de próxima página', () => {
      const oitoViagens = criarMockViagens(8);
      render(
        <HistoricoViagens
          viagens={oitoViagens}
          onSelectViagem={vi.fn()}
        />
      );

      const btnProxima = screen.getByRole('button', { name: /Próxima página/i });
      fireEvent.click(btnProxima);

      // Agora na página 2, os itens 6 a 8 devem estar visíveis
      for (let i = 6; i <= 8; i++) {
        expect(screen.getByText(new RegExp(`Origem ${i} ➔ Destino ${i}`, 'i'))).toBeInTheDocument();
      }

      // Itens 1 a 5 não devem estar mais visíveis
      for (let i = 1; i <= 5; i++) {
        expect(screen.queryByText(new RegExp(`Origem ${i} ➔ Destino ${i}`, 'i'))).toBeNull();
      }

      // Botão da página 2 ativo e Próxima desabilitada (última página)
      const btnPagina2 = screen.getByRole('button', { name: /Ir para a página 2/i });
      expect(btnPagina2).toHaveAttribute('aria-current', 'page');
      expect(btnProxima).toBeDisabled();

      // Voltar para a página 1 com botão Anterior
      const btnAnterior = screen.getByRole('button', { name: /Página anterior/i });
      expect(btnAnterior).not.toBeDisabled();
      fireEvent.click(btnAnterior);

      // Itens 1 a 5 voltam a ficar visíveis
      expect(screen.getByText(/Origem 1 ➔ Destino 1/i)).toBeInTheDocument();
    });

    it('não deve exibir a barra de paginação quando houver 5 ou menos viagens', () => {
      const cincoViagens = criarMockViagens(5);
      render(
        <HistoricoViagens
          viagens={cincoViagens}
          onSelectViagem={vi.fn()}
        />
      );

      // Todos os 5 itens visíveis
      for (let i = 1; i <= 5; i++) {
        expect(screen.getByText(new RegExp(`Origem ${i} ➔ Destino ${i}`, 'i'))).toBeInTheDocument();
      }

      // Paginação não renderizada
      expect(screen.queryByRole('navigation', { name: /Paginação do histórico de viagens/i })).toBeNull();
    });
  });
});
