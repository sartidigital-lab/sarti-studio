/* sarti-studio/js/main.js */

document.addEventListener('DOMContentLoaded', () => {
  // CONFIGURAÇÃO CENTRAL: Insira aqui o número do WhatsApp da Sarti Studio (apenas números, com DDD e DDI)
  const WHATSAPP_NUMBER = '5527995145536'; // Exemplo: 55 + 11 + 999999999

  // 1. Configuração Dinâmica de Links do WhatsApp
  setupWhatsAppLinks(WHATSAPP_NUMBER);

  // 2. Animação de Reveal no Scroll (Intersection Observer)
  setupScrollReveal();

  // 3. Exibição do Botão Flutuante do WhatsApp
  setupFloatingWhatsAppButton();

  // 4. Fallback de Accordion Exclusivo (para navegadores antigos)
  setupAccordionFallback();

  // 5. Configuração da Calculadora de ROI Interativa
  setupROICalculator(WHATSAPP_NUMBER);

  // 6. Configuração de Rastreamento de Conversões (GA4 + Pixel)
  setupCTATracking();
});

/**
 * Configura todos os botões e links de CTA para o WhatsApp com mensagens dinâmicas
 * @param {string} number Número de telefone no formato internacional
 */
function setupWhatsAppLinks(number) {
  const ctaButtons = document.querySelectorAll('[data-whatsapp-cta]');

  ctaButtons.forEach(btn => {
    const prefillMessage = btn.getAttribute('data-whatsapp-message') || 'Olá! Gostaria de agendar um diagnóstico.';
    const encodedMessage = encodeURIComponent(prefillMessage);
    const whatsappUrl = `https://wa.me/${number}?text=${encodedMessage}`;

    btn.setAttribute('href', whatsappUrl);
    btn.setAttribute('target', '_blank');
    btn.setAttribute('rel', 'noopener noreferrer');
  });
}

/**
 * Implementa animações de reveal ao scrollar a página
 */
function setupScrollReveal() {
  const revealElements = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null, // viewport
      threshold: 0.15, // dispara quando 15% do elemento estiver visível
      rootMargin: '0px 0px -50px 0px' // margem inferior para disparar um pouco antes de entrar totalmente
    };

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Para de observar após animar uma vez (one-shot reveal)
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback para navegadores legados que não suportam IntersectionObserver
    revealElements.forEach(el => el.classList.add('is-visible'));
  }
}

/**
 * Controla a visibilidade e o comportamento do botão flutuante do WhatsApp
 */
function setupFloatingWhatsAppButton() {
  const floatingBtn = document.querySelector('.btn--whatsapp-floating');
  if (!floatingBtn) return;

  window.addEventListener('scroll', () => {
    // Exibe o botão após rolar 400px (passou da dobra do Hero)
    if (window.scrollY > 400) {
      floatingBtn.classList.add('is-visible');
    } else {
      floatingBtn.classList.remove('is-visible');
    }
  }, { passive: true });
}

/**
 * Fallback de Accordion para garantir que apenas um item do FAQ fique aberto por vez
 * (Caso o navegador não suporte o atributo name="faq" nativo no <details>)
 */
function setupAccordionFallback() {
  const detailsElements = document.querySelectorAll('.accordion details');

  detailsElements.forEach(targetDetails => {
    targetDetails.addEventListener('toggle', (e) => {
      // Só executa se o elemento foi aberto
      if (targetDetails.open) {
        detailsElements.forEach(details => {
          if (details !== targetDetails && details.open) {
            details.open = false;
          }
        });
      }
    });
  });
}

/**
 * Controla e calcula o Retorno sobre Investimento (ROI) interativo
 * @param {string} number Número de telefone do WhatsApp
 */
function setupROICalculator(number) {
  // Inputs
  const inputHours = document.getElementById('input-hours');
  const inputCost = document.getElementById('input-cost');
  const inputLeads = document.getElementById('input-leads');

  // Displays
  const displayHours = document.getElementById('display-hours');
  const displayCost = document.getElementById('display-cost');
  const displayLeads = document.getElementById('display-leads');

  // Outputs
  const outputHours = document.getElementById('roi-hours-saved');
  const outputFinance = document.getElementById('roi-finance-saved');
  const outputSales = document.getElementById('roi-sales-recovered');
  const ctaButton = document.getElementById('roi-whatsapp-cta');

  if (!inputHours || !inputCost || !inputLeads) return;

  function calculate() {
    const hours = parseInt(inputHours.value, 10);
    const cost = parseInt(inputCost.value, 10);
    const leads = parseInt(inputLeads.value, 10);

    // Atualiza Displays na UI
    displayHours.textContent = `${hours}h`;
    displayCost.textContent = `R$ ${cost}`;
    displayLeads.textContent = leads;

    // Fórmulas de ROI (Anual)
    // 1. Tempo Livre Economizado por ano (80% de processos repetitivos eliminados)
    const hoursSaved = Math.round(hours * 4.33 * 0.8 * 12);
    
    // 2. Economia Operacional direta por ano (Horas economizadas * custo da hora)
    const financeSaved = Math.round(hoursSaved * cost);
    
    // 3. Faturamento Recuperado (30% dos leads perdidos salvos com atendimento IA, Ticket Médio R$ 150)
    const salesRecovered = Math.round(leads * 0.3 * 150 * 12);

    // Total de benefício estimado
    const totalBenefit = financeSaved + salesRecovered;

    // Formatações
    const formattedHours = hoursSaved.toLocaleString('pt-BR') + 'h';
    const formattedFinance = 'R$ ' + financeSaved.toLocaleString('pt-BR');
    const formattedSales = 'R$ ' + salesRecovered.toLocaleString('pt-BR');
    const formattedTotal = 'R$ ' + totalBenefit.toLocaleString('pt-BR');

    // Atualiza Outputs na UI
    outputHours.textContent = formattedHours;
    outputFinance.textContent = formattedFinance;
    outputSales.textContent = formattedSales;

    // Atualiza o texto do botão CTA com a economia calculada
    if (ctaButton) {
      ctaButton.textContent = `🚀 Quero Economizar ${formattedFinance} / ano`;
      
      // Mensagem personalizada baseada nos sliders
      const prefillMessage = `Olá! Fiz a simulação de ROI no site da Sarti Studio. Minha empresa perde cerca de ${hours}h/semana em tarefas manuais e deixa de ganhar cerca de ${leads} clientes/mês por lentidão no retorno. Quero economizar esses ${formattedFinance} operacionais por ano com as automações e IA de vocês.`;
      
      const encodedMessage = encodeURIComponent(prefillMessage);
      ctaButton.setAttribute('href', `https://wa.me/${number}?text=${encodedMessage}`);
      ctaButton.setAttribute('target', '_blank');
      ctaButton.setAttribute('rel', 'noopener noreferrer');
    }
  }

  // Event Listeners para atualizar no arraste dos sliders
  inputHours.addEventListener('input', calculate);
  inputCost.addEventListener('input', calculate);
  inputLeads.addEventListener('input', calculate);

  // Executa cálculo inicial no load da página
  calculate();
}

/**
 * Configura o rastreamento automático de cliques nos CTAs de WhatsApp
 */
function setupCTATracking() {
  const ctaButtons = document.querySelectorAll('[data-whatsapp-cta]');

  ctaButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.getAttribute('data-tracking-label') || 'desconhecido';

      // Log no console para depuração/verificação local
      console.log(`[Tracking] Clique no CTA do WhatsApp. Seção: ${section}`);

      // 1. Disparo de Evento para Google Analytics 4 (gtag)
      if (typeof gtag === 'function') {
        gtag('event', 'click_whatsapp', {
          'whatsapp_section': section
        });
      }

      // 2. Disparo de Evento para Meta Pixel (Facebook Pixel)
      if (typeof fbq === 'function') {
        fbq('track', 'Lead', {
          content_name: 'Conversa WhatsApp',
          content_category: 'CTA WhatsApp',
          section: section
        });
      }
    });
  });
}
