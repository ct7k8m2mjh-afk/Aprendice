/**
 * Datas das provas mostradas no Início (ingresso da prova em destaque). Pedido do dono (01/12/2026): a data aparece
 * como "prevista" até o edital sair; com o edital, vira "oficial", com a fonte. A data que o aluno informa no perfil
 * (perfil.datasProva) vale acima destas.
 *
 * Atualizar a cada edital. Prova sem data aqui e sem data do aluno aparece com "Informar a data".
 */
export type StatusData = 'prevista' | 'oficial';

export interface DataProva {
  /** nome da edição, como aparece no ingresso ("ENEM 2027") */
  edicao: string;
  /** dia da prova (ou do primeiro dia), "AAAA-MM-DD"; nas previstas, uma data provável só para contar as semanas */
  dia: string;
  status: StatusData;
  /** como a data aparece no selo ("nov. de 2027", "6 e 7 de dez.") */
  rotulo: string;
  /** de onde veio a data */
  fonte: string;
}

export const DATAS_PROVA: Record<string, DataProva> = {
  enem: { edicao: 'ENEM 2027', dia: '2027-11-07', status: 'prevista', rotulo: 'nov. de 2027', fonte: 'Previsão: o ENEM costuma ser em novembro; a data sai no edital do Inep.' },
  fuvest: { edicao: 'Fuvest 2027', dia: '2026-12-06', status: 'oficial', rotulo: '6 e 7 de dez.', fonte: 'Edital Fuvest 2027 (2ª fase), fuvest.br' },
};
