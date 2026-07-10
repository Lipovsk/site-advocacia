/* =========================================================
   SCRIPT.JS
   Interações do site: navbar ao rolar, menu mobile,
   scroll suave, animações de revelação e formulário.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -------------------------------------------------------
     1. NAVBAR: adiciona fundo sólido ao rolar a página
     ------------------------------------------------------- */
  const navbar = document.getElementById('navbar');

  function handleNavbarScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  }
  window.addEventListener('scroll', handleNavbarScroll);
  handleNavbarScroll(); // executa uma vez ao carregar

  /* -------------------------------------------------------
     2. MENU MOBILE (hambúrguer)
     ------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    navToggle.classList.toggle('is-active', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  // Fecha o menu mobile automaticamente ao clicar em um link
  document.querySelectorAll('.navbar__link').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      navToggle.classList.remove('is-active');
      navToggle.setAttribute('aria-expanded', false);
    });
  });

  /* -------------------------------------------------------
     3. SCROLL SUAVE ao clicar nos links da navbar
     (o CSS "scroll-behavior: smooth" já cobre a maioria dos casos,
     mas o cálculo abaixo garante o offset correto da navbar fixa)
     ------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      const navHeight = navbar.offsetHeight;
      const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight + 1;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth',
      });
    });
  });

  /* -------------------------------------------------------
     4. ANIMAÇÃO DE REVELAÇÃO AO ROLAR (scroll reveal)
     Elementos com [data-reveal] aparecem suavemente
     quando entram na área visível da tela.
     ------------------------------------------------------- */
  const revealElements = document.querySelectorAll('[data-reveal]');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target); // anima apenas uma vez
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  /* -------------------------------------------------------
     5. FORMULÁRIO DE CONTATO VIA WHATSAPP
     ------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  const whatsappNumber = '55SEUNUMEROAQUI';

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nome = contactForm.elements.nome.value.trim();
    const telefone = contactForm.elements.telefone.value.trim();
    const assunto = contactForm.elements.assunto.value.trim();
    const mensagem = contactForm.elements.mensagem.value.trim();

    formNote.classList.remove('is-error', 'is-success');

    if (!nome || !telefone || !assunto || !mensagem) {
      formNote.textContent = 'Por favor, preencha todos os campos antes de enviar pelo WhatsApp.';
      formNote.classList.add('is-error');
      return;
    }

    const whatsappMessage = `Olá, vim pelo site.

Nome: ${nome}
Telefone: ${telefone}
Assunto: ${assunto}
Mensagem: ${mensagem}`;

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

    formNote.textContent = 'Abrindo o WhatsApp para envio da mensagem.';
    formNote.classList.add('is-success');
    window.open(whatsappUrl, '_blank', 'noopener');
  });

  /* -------------------------------------------------------
     6. ANO ATUAL NO RODAPÉ
     ------------------------------------------------------- */
  document.getElementById('year').textContent = new Date().getFullYear();

});
