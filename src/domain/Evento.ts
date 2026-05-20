export class Evento {
  constructor(
    public id: string,
    public titulo: string,
    public dataHora: Date,
    public professorId: string,
    public salaId: string
  ) {
    this.validar();
  }

  private validar() {
    const tituloLimpo = this.titulo.trim();
    
    if (tituloLimpo.length < 5) {
      throw new Error("Domínio: Título do evento muito curto.");
    }
    
    // Garante que o título não exceda o tamanho máximo permitido
    if (tituloLimpo.length > 100) {
      throw new Error("O título do evento não pode passar de 100 caracteres.");
    }
  }

  conflitaHorarioCom(outroEvento: Evento): boolean {
    return this.dataHora.getTime() === outroEvento.dataHora.getTime();
  }
}