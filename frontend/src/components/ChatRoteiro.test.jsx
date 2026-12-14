import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ChatRoteiro from './ChatRoteiro';
import * as api from '../services/api';

// Mock das funções de API do chat e despacho
vi.mock('../services/api', () => ({
  enviarMensagemChatRoteiro: vi.fn(),
  despacharRoteiroN8N: vi.fn(),
  getIdiomaAtual: vi.fn(() => 'pt-BR'),
  setIdiomaAtual: vi.fn(),
}));

// Mock do scrollIntoView para evitar erro no jsdom
window.HTMLElement.prototype.scrollIntoView = vi.fn();

describe('Componente ChatRoteiro (Layout AI Agent & WCAG 2.1 AA)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve renderizar o cabeçalho moderno com pílula "AI agent" e status online', () => {
    render(<ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} onToast={() => {}} />);

    expect(screen.getByText('AI agent')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /expandir para tela cheia/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mais opções/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /recolher assistente/i })).toBeInTheDocument();
  });

  it('deve renderizar a mensagem de boas-vindas com o selo "Answered by AI"', () => {
    render(<ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} onToast={() => {}} />);

    expect(screen.getByText(/consultor de viagem inteligente/i)).toBeInTheDocument();
    expect(screen.getByText('Answered by AI')).toBeInTheDocument();
  });

  it('deve permitir enviar mensagem do usuário e renderizar a resposta da IA', async () => {
    api.enviarMensagemChatRoteiro.mockResolvedValueOnce({
      resposta: 'Recomendo uma parada no Parque Nacional de Sete Cidades.',
    });

    render(
      <ChatRoteiro
        dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }}
        usuario={{ nome: 'Instrutor', foto: 'https://example.com/foto.jpg' }}
        onToast={() => {}}
      />
    );

    const input = screen.getByPlaceholderText(/digite sua mensagem/i);
    const botaoEnviar = screen.getByRole('button', { name: /enviar mensagem/i });

    fireEvent.change(input, { target: { value: 'Quais paradas culturais recomenda?' } });
    fireEvent.click(botaoEnviar);

    expect(screen.getByText('Quais paradas culturais recomenda?')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Recomendo uma parada no Parque Nacional de Sete Cidades.')).toBeInTheDocument();
    });

    expect(api.enviarMensagemChatRoteiro).toHaveBeenCalledTimes(1);
  });

  it('deve alternar a expansão do card ao clicar no botão de expandir', () => {
    const { container } = render(
      <ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} onToast={() => {}} />
    );

    const btnExpandir = screen.getByRole('button', { name: /expandir para tela cheia/i });
    fireEvent.click(btnExpandir);

    expect(container.querySelector('.chat-modern-card--expandido')).toBeInTheDocument();

    const btnMinimizar = screen.getByRole('button', { name: /reduzir janela/i });
    fireEvent.click(btnMinimizar);

    expect(container.querySelector('.chat-modern-card--expandido')).not.toBeInTheDocument();
  });

  it('deve permitir recolher e reabrir o assistente', () => {
    render(<ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} onToast={() => {}} />);

    const btnFechar = screen.getByRole('button', { name: /recolher assistente/i });
    fireEvent.click(btnFechar);

    const btnReabrir = screen.getByRole('button', { name: /abrir chat do ai agent/i });
    expect(btnReabrir).toBeInTheDocument();

    fireEvent.click(btnReabrir);
    expect(screen.getByText('AI agent')).toBeInTheDocument();
  });

  it('não deve exibir opção de despacho por Markdown nem no menu nem no rodapé', () => {
    render(<ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} onToast={() => {}} />);

    expect(screen.queryByText(/baixar roteiro/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/markdown/i)).not.toBeInTheDocument();

    const btnOpcoes = screen.getByRole('button', { name: /mais opções/i });
    fireEvent.click(btnOpcoes);

    expect(screen.queryByRole('menuitem', { name: /baixar roteiro/i })).not.toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /enviar por whatsapp/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /enviar por e-mail/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /reiniciar conversa/i })).toBeInTheDocument();
  });

  it('deve utilizar diretamente o e-mail da conta Google conectada sem solicitar prompt', async () => {
    const handleToast = vi.fn();
    const promptSpy = vi.spyOn(window, 'prompt');
    api.despacharRoteiroN8N.mockResolvedValueOnce({ sucesso: true });

    render(
      <ChatRoteiro
        dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }}
        usuario={{
          id: 'user-google-123',
          nome: 'Instrutor Exemplo',
          email: 'admin@example.com',
          e_visitante: false,
        }}
        onToast={handleToast}
      />
    );

    const btnEmail = screen.getByRole('button', { name: /enviar por e-mail/i });
    fireEvent.click(btnEmail);

    expect(promptSpy).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(api.despacharRoteiroN8N).toHaveBeenCalledWith(
        expect.objectContaining({
          canal: 'email',
          destinatario: 'admin@example.com',
        })
      );
    });
    expect(handleToast).toHaveBeenCalledWith(
      expect.stringContaining('admin@example.com'),
      'success'
    );
  });

  it('deve utilizar diretamente o telefone da conta Google conectada sem solicitar prompt', async () => {
    const handleToast = vi.fn();
    const promptSpy = vi.spyOn(window, 'prompt');
    api.despacharRoteiroN8N.mockResolvedValueOnce({ sucesso: true });

    render(
      <ChatRoteiro
        dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }}
        usuario={{
          id: 'user-google-123',
          nome: 'Instrutor Exemplo',
          email: 'admin@example.com',
          telefone: '86999998888',
          e_visitante: false,
        }}
        onToast={handleToast}
      />
    );

    const btnWhatsapp = screen.getByRole('button', { name: /enviar por whatsapp/i });
    fireEvent.click(btnWhatsapp);

    expect(promptSpy).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(api.despacharRoteiroN8N).toHaveBeenCalledWith(
        expect.objectContaining({
          canal: 'whatsapp',
          destinatario: '86999998888',
        })
      );
    });
  });

  it('deve desrecolher automaticamente o assistente quando a abaAtiva for alterada para "chat"', () => {
    const { rerender } = render(
      <ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} abaAtiva="todos" onToast={() => {}} />
    );

    // Recolhe o assistente
    const btnFechar = screen.getByRole('button', { name: /recolher assistente/i });
    fireEvent.click(btnFechar);
    expect(screen.getByRole('button', { name: /abrir chat do ai agent/i })).toBeInTheDocument();

    // Alterna a aba para 'chat'
    rerender(
      <ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} abaAtiva="chat" onToast={() => {}} />
    );

    // Assistente deve ser reaberto automaticamente
    expect(screen.getByText('AI agent')).toBeInTheDocument();
  });

  it('deve apresentar as opções em botões na Etapa 1 e avançar automaticamente ao clicar em um botão', async () => {
    render(<ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} onToast={() => {}} />);

    // Verifica botões da etapa 1
    const btnCultural = screen.getByRole('button', { name: /cultural & histórico/i });
    const btnGastronomia = screen.getByRole('button', { name: /gastronomia regional/i });
    expect(btnCultural).toBeInTheDocument();
    expect(btnGastronomia).toBeInTheDocument();

    // Clica no botão cujo clique já é a informação
    fireEvent.click(btnGastronomia);

    // Deve registrar a escolha do usuário como mensagem
    expect(screen.getByText(/gastronomia regional/i)).toBeInTheDocument();

    // Deve avançar para a pergunta da etapa 2 (Ritmo de Paradas)
    await waitFor(() => {
      expect(screen.getByText(/ritmo do percurso/i)).toBeInTheDocument();
    });

    // Deve exibir as opções da etapa 2
    expect(screen.getByRole('button', { name: /a cada 2h/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /apenas reabastecer/i })).toBeInTheDocument();
  });

  it('deve ativar o campo de escrita apenas quando a opção exigir texto personalizado', async () => {
    const { container } = render(
      <ChatRoteiro dadosViagem={{ origem: 'Teresina', destino: 'Parnaíba' }} onToast={() => {}} />
    );

    // Inicialmente, o form está recolhido
    const formInput = container.querySelector('.chat-pill-input-form');
    expect(formInput).toHaveClass('chat-pill-input-form--recolhido');

    // Clica na opção que exige texto
    const btnOutro = screen.getByRole('button', { name: /outro perfil/i });
    fireEvent.click(btnOutro);

    // O form passa a estar ativo
    expect(formInput).toHaveClass('chat-pill-input-form--ativo');
    expect(screen.getByRole('button', { name: /voltar às opções/i })).toBeInTheDocument();
  });
});
