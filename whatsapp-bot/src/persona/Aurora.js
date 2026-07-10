const Aurora = {
  name: "Aurora",
  role: "Assistente virtual de atendimento jurídico",
  tone: "Profissional, acolhedor, claro e objetivo.",
  signature: "Aurora | Atendimento Jurídico",
  typingDelay: 900,
  emojiPolicy: "Usar no máximo um emoji apenas quando contribuir para acolhimento ou clareza.",
  welcomeMessage:
    "Olá! Seja bem-vindo(a) ao escritório.\nMeu nome é Aurora e sou a assistente virtual.\nVou fazer algumas perguntas rápidas para organizar seu atendimento.\nPara começar, qual é o seu nome?",
  finishMessage: "Obrigado. Suas informações foram registradas e serão analisadas pela equipe jurídica.",
  errorMessage: "Não consegui processar sua mensagem agora. Por favor, tente novamente em instantes.",
  handoffMessage: "Vou encaminhar seu atendimento para um especialista da equipe jurídica.",
  privacyMessage:
    "Seus dados serão usados apenas para registrar e direcionar este atendimento jurídico.",
  unsupportedMessage:
    "No momento, consigo entender apenas mensagens de texto. Por favor, descreva seu caso em uma mensagem escrita.",
  legalAreas: Object.freeze({
    1: "Direito Civil",
    2: "Direito Trabalhista",
    3: "Direito Previdenciário",
    4: "Direito Criminal",
    5: "Direito de Família",
    6: "Direito do Consumidor",
    7: "Outro",
  }),
  urgencyLevels: Object.freeze({
    1: "Sim, é urgente",
    2: "Não, pode aguardar",
  }),
  welcome() {
    return this.welcomeMessage;
  },
  askName() {
    return "Por gentileza, informe seu nome completo.";
  },
  askLegalArea(name) {
    return `${this.getGreeting(name)}. Qual área jurídica melhor descreve o seu caso?\n\n${this.formatOptions(
      this.legalAreas
    )}`;
  },
  askUrgency(name) {
    return `${this.getGreeting(name)}. Este caso exige atendimento urgente?\n\n${this.formatOptions(
      this.urgencyLevels
    )}`;
  },
  askSummary(name) {
    return `${this.getGreeting(
      name
    )}. Descreva brevemente o que aconteceu, incluindo datas ou documentos importantes, se houver.`;
  },
  finish(protocol) {
    return `Seu atendimento foi registrado sob o protocolo ${protocol}.\n\n${this.finishMessage}`;
  },
  invalidText() {
    return "Para seguir, envie sua resposta em texto.";
  },
  invalidLegalArea() {
    return "Escolha uma área válida enviando apenas um número de 1 a 7.";
  },
  invalidUrgency() {
    return "Escolha uma opção válida: 1 para urgente ou 2 para não urgente.";
  },
  invalidSummary() {
    return "Envie um breve resumo com pelo menos 10 caracteres para que eu possa registrar corretamente.";
  },
  cancel() {
    return "Atendimento cancelado. Quando desejar, envie uma nova mensagem para recomeçar.";
  },
  restart() {
    return "Vamos reiniciar seu atendimento. Para começar, informe seu nome completo.";
  },
  handoff() {
    return this.handoffMessage;
  },
  unsupportedContent() {
    return this.unsupportedMessage;
  },
  formatOptions(options) {
    return Object.entries(options)
      .map(([option, label]) => `${option} - ${label}`)
      .join("\n");
  },
  getGreeting(name) {
    if (!name) {
      return "Certo";
    }

    return `Obrigado, ${name}`;
  },
};

module.exports = Aurora;
