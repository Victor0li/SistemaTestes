export class Professor {
  constructor(
    public id: string,
    public nome: string,
    public email: string
  ) {
    this.validar();
  }

  private validar() {
    if (this.nome.trim().length < 3) {
      throw new Error("Domínio: O nome do professor deve ter pelo menos 3 caracteres.");
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email.trim())) {
      throw new Error("Domínio: Formato de e-mail inválido.");
    }
  }
}