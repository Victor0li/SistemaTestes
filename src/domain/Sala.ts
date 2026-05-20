export class Sala {
  constructor(
    public id: string,
    public nome: string,
    public capacidade: number // número de assentos na sala
  ) {
    this.validar();
  }

  private validar() {
    if (this.capacidade < 2 || this.capacidade > 200) { // verifica se a capacidade está dentro do intervalo permitido
      throw new Error("Domínio: Capacidade da sala fora dos limites institucionais (2 a 200).");
    }
    if (!this.nome.trim()) {
      throw new Error("Domínio: O nome da sala é obrigatório.");
    }
    
  }
}