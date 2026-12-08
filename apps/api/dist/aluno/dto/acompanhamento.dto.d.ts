export type AcaoAcompanhamento = 'INICIAR' | 'FINALIZAR' | 'REATIVAR';
export declare class AcompanhamentoDto {
    acao: AcaoAcompanhamento;
}
export declare class NovaConclusaoDto {
    idComponente: number;
    semestreConclusao: string;
}
export declare class MensagemDto {
    mensagem: string;
}
