// =========================
// FINANCEIRO
// =========================

let lancamentosFinanceiros = [];

try {
    lancamentosFinanceiros =
        JSON.parse(
            localStorage.getItem(
                "organiza3d_financeiro"
            )
        ) || [];
} catch (erro) {
    console.error(
        "Não foi possível carregar os lançamentos financeiros.",
        erro
    );

    lancamentosFinanceiros = [];
}

// =========================
// ELEMENTOS DO FINANCEIRO
// =========================

const botaoSalvarLancamento =
    document.getElementById(
        "salvar-lancamento"
    );

const botaoLimparFormularioLancamento =
    document.getElementById(
        "limpar-formulario-lancamento"
    );

const listaLancamentos =
    document.getElementById(
        "lista-financeiro"
    );

const campoTipoLancamento =
    document.getElementById(
        "tipo-lancamento"
    );

const campoCategoriaLancamento =
    document.getElementById(
        "categoria-lancamento"
    );

const campoDescricaoLancamento =
    document.getElementById(
        "descricao-lancamento"
    );

const campoValorLancamento =
    document.getElementById(
        "valor-lancamento"
    );

const campoDataLancamento =
    document.getElementById(
        "data-lancamento"
    );

const campoFormaPagamentoLancamento =
    document.getElementById(
        "forma-pagamento-lancamento"
    );

const campoSituacaoLancamento =
    document.getElementById(
        "situacao-lancamento"
    );

const campoValorPagoLancamento =
    document.getElementById(
        "valor-pago-lancamento"
    );


const campoOrigemLancamento =
    document.getElementById(
        "origem-lancamento"
    );

const campoObservacoesLancamento =
    document.getElementById(
        "observacoes-lancamento"
    );

const filtroTipoFinanceiro =
    document.getElementById(
        "filtro-tipo-financeiro"
    );

const filtroSituacaoFinanceiro =
    document.getElementById(
        "filtro-situacao-financeiro"
    );

const filtroDataInicialFinanceiro =
    document.getElementById(
        "filtro-data-inicial-financeiro"
    );

const filtroDataFinalFinanceiro =
    document.getElementById(
        "filtro-data-final-financeiro"
    );

const botaoAplicarFiltrosFinanceiro =
    document.getElementById(
        "aplicar-filtros-financeiro"
    );

const botaoLimparFiltrosFinanceiro =
    document.getElementById(
        "limpar-filtros-financeiro"
    );

const menuFinanceiro =
    document.querySelector(
        '[data-pagina="financeiro"]'
    );

// =========================
// ARMAZENAMENTO
// =========================


function salvarLancamentosFinanceiros() {

    localStorage.setItem(
        "organiza3d_financeiro",
        JSON.stringify(
            lancamentosFinanceiros
        )
    );

    if (
        typeof window.atualizarDashboardCompleto ===
        "function"
    ) {

        try {

            window.atualizarDashboardCompleto();

        } catch (erro) {

            console.error(
                "Erro ao atualizar o Dashboard:",
                erro
            );

        }

    }

}


function calcularVencimentoParcelaFinanceiro(
    primeiroVencimento,
    mesesAdicionar
) {
    if (!primeiroVencimento) {
        return "";
    }

    const partes =
        primeiroVencimento.split("-");

    if (partes.length !== 3) {
        return primeiroVencimento;
    }

    const ano =
        Number(partes[0]);

    const mes =
        Number(partes[1]) - 1;

    const dia =
        Number(partes[2]);

    const primeiroDiaDoMes =
        new Date(
            ano,
            mes + mesesAdicionar,
            1
        );

    const ultimoDiaDoMes =
        new Date(
            primeiroDiaDoMes.getFullYear(),
            primeiroDiaDoMes.getMonth() + 1,
            0
        ).getDate();

    const diaAjustado =
        Math.min(
            dia,
            ultimoDiaDoMes
        );

    const dataParcela =
        new Date(
            primeiroDiaDoMes.getFullYear(),
            primeiroDiaDoMes.getMonth(),
            diaAjustado
        );

    const anoFinal =
        dataParcela.getFullYear();

    const mesFinal =
        String(
            dataParcela.getMonth() + 1
        ).padStart(2, "0");

    const diaFinal =
        String(
            dataParcela.getDate()
        ).padStart(2, "0");

    return (
        `${anoFinal}-` +
        `${mesFinal}-` +
        `${diaFinal}`
    );
}

window.sincronizarCompraFilamentoFinanceiro =
function (filamento) {

    if (!filamento || !filamento.id) {
        return [];
    }

   
    const idsAnteriores =
        Array.isArray(
            filamento.lancamentosFinanceirosIds
        )
            ? filamento.lancamentosFinanceirosIds
            : [];

    const idsProtegidos =
        protegerPagamentosCompraFinanceiro(
            "Filamento",
            filamento.id,
            idsAnteriores
        );

    if (idsProtegidos !== null) {

        return idsProtegidos;

    }


    lancamentosFinanceiros =
        lancamentosFinanceiros.filter(
            function (lancamento) {

                const idEstaVinculado =
                    idsAnteriores.some(
                        function (id) {

                            return (
                                String(id) ===
                                String(lancamento.id)
                            );
                        }
                    );

                const pertenceAoFilamento =
                    lancamento.origem ===
                        "Filamento" &&
                    String(
                        lancamento.origemId
                    ) ===
                    String(
                        filamento.id
                    );

                return (
                    !idEstaVinculado &&
                    !pertenceAoFilamento
                );
            }
        );

    const valorTotal =
        Number(
            filamento.valor || 0
        );

    if (
        Number.isNaN(valorTotal) ||
        valorTotal <= 0
    ) {
        salvarLancamentosFinanceiros();
        mostrarLancamentosFinanceiros();

        return [];
    }

    const formaPagamento =
        filamento.formaPagamento || "";

    const compraNoCredito =
        formaPagamento ===
        "Cartão de crédito";

    const totalParcelas =
        compraNoCredito
            ? Math.max(
                1,
                Number(
                    filamento.parcelas || 1
                )
            )
            : 1;

    const situacaoInformada =
        filamento.situacaoPagamento ||
        (
            compraNoCredito
                ? "Pendente"
                : "Pago"
        );

    const valorTotalCentavos =
        Math.round(
            valorTotal * 100
        );

    const valorBaseCentavos =
        Math.floor(
            valorTotalCentavos /
            totalParcelas
        );

    const centavosRestantes =
        valorTotalCentavos -
        (
            valorBaseCentavos *
            totalParcelas
        );

    const grupoCompraId =
        `filamento-${filamento.id}`;

    const novosIds = [];

    for (
        let indice = 0;
        indice < totalParcelas;
        indice += 1
    ) {
        const numeroParcela =
            indice + 1;

        const valorParcelaCentavos =
            valorBaseCentavos +
            (
                indice < centavosRestantes
                    ? 1
                    : 0
            );

        const valorParcela =
            valorParcelaCentavos / 100;

        const dataVencimento =
            compraNoCredito
                ? calcularVencimentoParcelaFinanceiro(
                    filamento.primeiroVencimento,
                    indice
                )
                : (
                    filamento.dataCompra ||
                    obterDataHojeFinanceiro()
                );

        const parcelaPaga =
            situacaoInformada ===
            "Pago";

        const idLancamento =
            Date.now() +
            indice +
            Math.floor(
                Math.random() * 1000
            );

        novosIds.push(
            idLancamento
        );

        lancamentosFinanceiros.push({
            id:
                idLancamento,

            tipo:
                "Despesa",

            categoria:
                "Filamento",

            descricao:
                (
                    `Compra de filamento ` +
                    `${filamento.material || ""} ` +
                    `${filamento.cor || ""}` +
                    (
                        totalParcelas > 1
                            ? ` - Parcela ${numeroParcela}/${totalParcelas}`
                            : ""
                    )
                ).trim(),

            valor:
                valorParcela,

            data:
                filamento.dataCompra ||
                obterDataHojeFinanceiro(),

            dataVencimento:
                dataVencimento,

            formaPagamento:
                formaPagamento,

            situacao:
                parcelaPaga
                    ? "Pago"
                    : "Pendente",

            valorPago:
                parcelaPaga
                    ? valorParcela
                    : 0,

            origem:
                "Filamento",

            origemId:
                filamento.id,

            grupoCompraId:
                grupoCompraId,

            parcelaNumero:
                numeroParcela,

            parcelaTotal:
                totalParcelas,

            cartao:
                compraNoCredito
                    ? filamento.cartao || ""
                    : "",

            observacoes:
                filamento.fornecedor
                    ? (
                        `Fornecedor: ` +
                        filamento.fornecedor
                    )
                    : "",

            automatico:
                true
        });
    }

    salvarLancamentosFinanceiros();
    mostrarLancamentosFinanceiros();

    return novosIds;
};

// =========================
// SINCRONIZAR COMPRA DE INSUMO
// ACESSÓRIOS E EMBALAGENS
// =========================

function sincronizarCompraInsumoFinanceiro(
    item,
    configuracao
) {

    if (
        !item ||
        !item.id ||
        !configuracao
    ) {
        return [];
    }

    const origem =
        configuracao.origem;

    const categoria =
        configuracao.categoria;

    const descricaoCompra =
        configuracao.descricaoCompra;

    const prefixoGrupo =
        configuracao.prefixoGrupo;

    
    const idsAnteriores =
        Array.isArray(
            item.lancamentosFinanceirosIds
        )
            ? item.lancamentosFinanceirosIds
            : [];

    const idsProtegidos =
        protegerPagamentosCompraFinanceiro(
            origem,
            item.id,
            idsAnteriores
        );

    if (idsProtegidos !== null) {

        return idsProtegidos;

    }


    // Remove somente lançamentos automáticos
    // anteriormente vinculados a este cadastro.
    lancamentosFinanceiros =
        lancamentosFinanceiros.filter(
            function (lancamento) {

                const idEstaVinculado =
                    idsAnteriores.some(
                        function (id) {

                            return (
                                String(id) ===
                                String(lancamento.id)
                            );

                        }
                    );

                const pertenceAoItem =
                    lancamento.origem ===
                        origem &&
                    String(
                        lancamento.origemId
                    ) ===
                    String(
                        item.id
                    ) &&
                    lancamento.automatico ===
                        true;

                return (
                    !idEstaVinculado &&
                    !pertenceAoItem
                );

            }
        );

    const valorTotal =
        Number(
            item.valorCompra || 0
        );

    if (
        Number.isNaN(valorTotal) ||
        valorTotal <= 0
    ) {

        salvarLancamentosFinanceiros();
        mostrarLancamentosFinanceiros();

        return [];

    }

    const formaPagamento =
        item.formaPagamento || "";

    const compraNoCredito =
        formaPagamento ===
        "Cartão de crédito";

    const totalParcelas =
        compraNoCredito
            ? Math.max(
                1,
                Number(
                    item.parcelas || 1
                )
            )
            : 1;

    const situacaoInformada =
        item.situacaoPagamento ||
        (
            compraNoCredito
                ? "Pendente"
                : "Pago"
        );

    const valorTotalCentavos =
        Math.round(
            valorTotal * 100
        );

    const valorBaseCentavos =
        Math.floor(
            valorTotalCentavos /
            totalParcelas
        );

    const centavosRestantes =
        valorTotalCentavos -
        (
            valorBaseCentavos *
            totalParcelas
        );

    const grupoCompraId =
        `${prefixoGrupo}-${item.id}`;

    const novosIds = [];

    for (
        let indice = 0;
        indice < totalParcelas;
        indice += 1
    ) {

        const numeroParcela =
            indice + 1;

        const valorParcelaCentavos =
            valorBaseCentavos +
            (
                indice < centavosRestantes
                    ? 1
                    : 0
            );

        const valorParcela =
            valorParcelaCentavos / 100;

        const dataVencimento =
            compraNoCredito
                ? calcularVencimentoParcelaFinanceiro(
                    item.primeiroVencimento,
                    indice
                )
                : (
                    item.dataCompra ||
                    obterDataHojeFinanceiro()
                );

        const parcelaPaga =
            situacaoInformada ===
            "Pago";

        const idLancamento =
            Date.now() +
            indice +
            Math.floor(
                Math.random() * 1000
            );

        novosIds.push(
            idLancamento
        );

        lancamentosFinanceiros.push({

            id:
                idLancamento,

            tipo:
                "Despesa",

            categoria:
                categoria,

            descricao:
                (
                    `${descricaoCompra} ` +
                    `${item.nome || ""}` +
                    (
                        totalParcelas > 1
                            ? (
                                ` - Parcela ` +
                                `${numeroParcela}/` +
                                `${totalParcelas}`
                            )
                            : ""
                    )
                ).trim(),

            valor:
                valorParcela,

            data:
                item.dataCompra ||
                obterDataHojeFinanceiro(),

            dataVencimento:
                dataVencimento,

            formaPagamento:
                formaPagamento,

            situacao:
                parcelaPaga
                    ? "Pago"
                    : "Pendente",

            valorPago:
                parcelaPaga
                    ? valorParcela
                    : 0,

            origem:
                origem,

            origemId:
                item.id,

            grupoCompraId:
                grupoCompraId,

            parcelaNumero:
                numeroParcela,

            parcelaTotal:
                totalParcelas,

            cartao:
                compraNoCredito
                    ? (
                        item.cartao ||
                        "Cartão empresarial"
                    )
                    : "",

            observacoes:
                item.fornecedor
                    ? (
                        `Fornecedor: ` +
                        item.fornecedor
                    )
                    : "",

            automatico:
                true

        });

    }

    salvarLancamentosFinanceiros();
    mostrarLancamentosFinanceiros();

    return novosIds;

}


// =========================
// COMPRA DE ACESSÓRIO
// =========================

window.sincronizarCompraAcessorioFinanceiro =
function (acessorio) {

    return sincronizarCompraInsumoFinanceiro(
        acessorio,
        {
            origem:
                "Acessório",

            categoria:
                "Acessório",

            descricaoCompra:
                "Compra de acessório",

            prefixoGrupo:
                "acessorio"
        }
    );

};


// =========================
// COMPRA DE EMBALAGEM
// =========================

window.sincronizarCompraEmbalagemFinanceiro =
function (embalagem) {

    return sincronizarCompraInsumoFinanceiro(
        embalagem,
        {
            origem:
                "Embalagem",

            categoria:
                "Embalagem",

            descricaoCompra:
                "Compra de embalagem",

            prefixoGrupo:
                "embalagem"
        }
    );

};

// =========================
// DATA
// =========================

function obterDataHojeFinanceiro() {
    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(
        hoje.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        hoje.getDate()
    ).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function formatarDataFinanceiro(data) {
    if (!data) {
        return "Não informada";
    }

    const partes = data.split("-");

    if (partes.length !== 3) {
        return data;
    }

    return (
        `${partes[2]}/` +
        `${partes[1]}/` +
        `${partes[0]}`
    );
}

// =========================
// NORMALIZAÇÃO
// =========================

function normalizarLancamentosFinanceiros() {
    lancamentosFinanceiros =
        lancamentosFinanceiros.map(
            function (lancamento, indice) {
                const valor = Number(
                    lancamento.valor || 0
                );

                let valorPago;

                if (
                    lancamento.valorPago ===
                    undefined
                ) {
                    valorPago =
                        lancamento.situacao ===
                            "Pendente"
                            ? 0
                            : valor;
                } else {
                    valorPago = Number(
                        lancamento.valorPago || 0
                    );
                }

                valorPago = Math.max(
                    0,
                    Math.min(
                        valor,
                        valorPago
                    )
                );

                let situacao =
                    lancamento.situacao;

                if (
                    ![
                        "Pago",
                        "Pendente",
                        "Parcial"
                    ].includes(situacao)
                ) {
                    if (
                        valor > 0 &&
                        valorPago >= valor
                    ) {
                        situacao = "Pago";
                    } else if (
                        valorPago > 0
                    ) {
                        situacao = "Parcial";
                    } else {
                        situacao = "Pendente";
                    }
                }

                if (valorPago >= valor && valor > 0) {
                    situacao = "Pago";
                } else if (valorPago > 0) {
                    situacao = "Parcial";
                } else {
                    situacao = "Pendente";
                }

                
return {
    ...lancamento,
    id:
        lancamento.id ||
        Date.now() + indice,


                    tipo:
                        lancamento.tipo ===
                            "Despesa"
                            ? "Despesa"
                            : "Entrada",

                    categoria:
                        lancamento.categoria ||
                        "Outros",

                    descricao:
                        lancamento.descricao ||
                        "Lançamento sem descrição",

                    valor:
                        valor,

                    data:
                        lancamento.data ||
                        obterDataHojeFinanceiro(),

                    formaPagamento:
                        lancamento.formaPagamento ||
                        "",

                    situacao:
                        situacao,

                    valorPago:
                        valorPago,

                        
                                        origem:
                        lancamento.origem ||
                        "Manual",

                    origemId:
                        lancamento.origemId ||
                        null,

                    vendaId:
                        lancamento.vendaId ||
                        null,
                    grupoCompraId:
                        lancamento.grupoCompraId ||
                        null,

                    dataVencimento:
                        lancamento.dataVencimento ||
                        "",

                    parcelaNumero:
                        Math.max(
                            1,
                            Number(
                                lancamento.parcelaNumero ||
                                1
                            )
                        ),

                    parcelaTotal:
                        Math.max(
                            1,
                            Number(
                                lancamento.parcelaTotal ||
                                1
                            )
                        ),

                    cartao:
                        lancamento.cartao ||
                        "",

                    observacoes:
                        lancamento.observacoes ||
                        "",

                    automatico:
                        Boolean(
                            lancamento.automatico
                        )
                };
            }
        );

    salvarLancamentosFinanceiros();
}

// =========================
// CÁLCULOS
// =========================

function obterValorRealizadoLancamento(
    lancamento
) {
    return Math.max(
        0,
        Number(
            lancamento.valorPago || 0
        )
    );
}

function obterValorPendenteLancamento(
    lancamento
) {
    const valor = Number(
        lancamento.valor || 0
    );

    const valorPago = Number(
        lancamento.valorPago || 0
    );

    return Math.max(
        0,
        valor - valorPago
    );
}

// =========================
// RESUMO FINANCEIRO
// =========================

function atualizarResumoFinanceiro() {
    let totalEntradas = 0;
    let totalDespesas = 0;
    let entradasPendentes = 0;
    let despesasPendentes = 0;

    lancamentosFinanceiros.forEach(
        function (lancamento) {
            const valorRealizado =
                obterValorRealizadoLancamento(
                    lancamento
                );

            const valorPendente =
                obterValorPendenteLancamento(
                    lancamento
                );

            if (
                lancamento.tipo ===
                "Entrada"
            ) {
                totalEntradas +=
                    valorRealizado;

                entradasPendentes +=
                    valorPendente;
            }

            if (
                lancamento.tipo ===
                "Despesa"
            ) {
                totalDespesas +=
                    valorRealizado;

                despesasPendentes +=
                    valorPendente;
            }
        }
    );

    const saldo =
        totalEntradas - totalDespesas;

    const totalPendente =
        entradasPendentes +
        despesasPendentes;

    const campoTotalEntradas =
        document.getElementById(
            "financeiro-total-entradas"
        );

    const campoTotalDespesas =
        document.getElementById(
            "financeiro-total-despesas"
        );

    const campoSaldo =
        document.getElementById(
            "financeiro-saldo"
        );

    const campoTotalPendente =
        document.getElementById(
            "financeiro-total-pendente"
        );

    const campoEntradasPendentes =
        document.getElementById(
            "financeiro-entradas-pendentes"
        );

    const campoDespesasPendentes =
        document.getElementById(
            "financeiro-despesas-pendentes"
        );

    if (campoTotalEntradas) {
        campoTotalEntradas.textContent =
            formatarDinheiro(
                totalEntradas
            );
    }

    if (campoTotalDespesas) {
        campoTotalDespesas.textContent =
            formatarDinheiro(
                totalDespesas
            );
    }

    if (campoSaldo) {
        campoSaldo.textContent =
            formatarDinheiro(
                saldo
            );
    }

    if (campoTotalPendente) {
        campoTotalPendente.textContent =
            formatarDinheiro(
                totalPendente
            );
    }

    if (campoEntradasPendentes) {
        campoEntradasPendentes.textContent =
            formatarDinheiro(
                entradasPendentes
            );
    }

    if (campoDespesasPendentes) {
        campoDespesasPendentes.textContent =
            formatarDinheiro(
                despesasPendentes
            );
    }
}

// =========================
// LISTAGEM
// =========================

function mostrarLancamentosFinanceiros(
    listaPersonalizada
) {
    if (!listaLancamentos) {
        return;
    }

    
    const lista =
        Array.isArray(listaPersonalizada)
            ? listaPersonalizada
            : filtrarLancamentosFinanceiros();


    if (lista.length === 0) {
        listaLancamentos.innerHTML =
            "<p>Nenhum lançamento cadastrado.</p>";

        atualizarResumoFinanceiro();
        return;
    }

    const lancamentosOrdenados =
        [...lista].sort(
            function (a, b) {
                const dataA =
                    a.data || "";

                const dataB =
                    b.data || "";

                if (dataA === dataB) {
                    return Number(b.id) -
                        Number(a.id);
                }

                return dataB.localeCompare(
                    dataA
                );
            }
        );

    listaLancamentos.innerHTML =
        lancamentosOrdenados
            .map(function (lancamento) {
                const valor =
                    Number(
                        lancamento.valor || 0
                    );

                const valorPago =
                    Number(
                        lancamento.valorPago || 0
                    );

                const valorPendente =
                    obterValorPendenteLancamento(
                        lancamento
                    );

                const formaPagamento =
                    lancamento.formaPagamento
                        ? escaparTexto(
                            lancamento
                                .formaPagamento
                        )
                        : "Não informada";

                const observacoes =
                    lancamento.observacoes
                        ? escaparTexto(
                            lancamento
                                .observacoes
                        )
                        : "Nenhuma";

                return `
                    <div class="card-item">

                        <h4>
                            ${escaparTexto(
                                lancamento.descricao
                            )}
                        </h4>

                        <p>
                            <strong>Tipo:</strong>
                            ${escaparTexto(
                                lancamento.tipo
                            )}
                        </p>

                        <p>
                            <strong>Categoria:</strong>
                            ${escaparTexto(
                                lancamento.categoria
                            )}
                        </p>

                        <p>
                            <strong>Data:</strong>
                            ${formatarDataFinanceiro(
                                lancamento.data
                            )}
                        </p>

                        <p>
                            <strong>Valor:</strong>
                            ${formatarDinheiro(
                                valor
                            )}
                        </p>

                        <p>
                            <strong>Situação:</strong>
                            ${escaparTexto(
                                lancamento.situacao
                            )}
                        </p>

                        <p>
                            <strong>Valor pago:</strong>
                            ${formatarDinheiro(
                                valorPago
                            )}
                        </p>

                        <p>
                            <strong>Valor pendente:</strong>
                            ${formatarDinheiro(
                                valorPendente
                            )}
                        </p>

                        <p>
                            <strong>Forma de pagamento:</strong>
                            ${formaPagamento}
                        </p>

                        <p>
                            <strong>Origem:</strong>
                            ${escaparTexto(
                                lancamento.origem
                            )}
                        </p>

                
                        <p>
                            <strong>Observações:</strong>
                            ${observacoes}
                        </p>

                        <button
                            type="button"
                            class="botao-excluir"
                            onclick="excluirLancamentoFinanceiro(
                                ${lancamento.id}
                            )">
                            Excluir
                        </button>

                    </div>
                `;
            })
            .join("");

    atualizarResumoFinanceiro();
}

// =========================
// FORMULÁRIO
// =========================

function limparFormularioFinanceiro() {
    if (campoTipoLancamento) {
        campoTipoLancamento.value =
            "Entrada";
    }

    if (campoCategoriaLancamento) {
        campoCategoriaLancamento.value =
            "";
    }

    if (campoDescricaoLancamento) {
        campoDescricaoLancamento.value =
            "";
    }

    if (campoValorLancamento) {
        campoValorLancamento.value =
            "";
    }

    if (campoDataLancamento) {
        campoDataLancamento.value =
            obterDataHojeFinanceiro();
    }

    if (
        campoFormaPagamentoLancamento
    ) {
        campoFormaPagamentoLancamento
            .value = "";
    }

    if (campoSituacaoLancamento) {
        campoSituacaoLancamento.value =
            "Pago";
    }

    if (campoValorPagoLancamento) {
        campoValorPagoLancamento.value =
            "";
    }

    if (campoOrigemLancamento) {
        campoOrigemLancamento.value =
            "Manual";
    }

    if (campoObservacoesLancamento) {
        campoObservacoesLancamento.value =
            "";
    }
}
function ajustarValorPagoFinanceiro() {
    if (
        !campoSituacaoLancamento ||
        !campoValorPagoLancamento ||
        !campoValorLancamento
    ) {
        return;
    }

    const valor =
        Number(
            campoValorLancamento.value || 0
        );

    const situacao =
        campoSituacaoLancamento.value;

    if (situacao === "Pago") {
        campoValorPagoLancamento.value =
            valor > 0
                ? valor
                : "";
    }

    if (situacao === "Pendente") {
        campoValorPagoLancamento.value =
            0;
    }
}

// =========================
// CADASTRO
// =========================

if (botaoSalvarLancamento) {
    botaoSalvarLancamento.addEventListener(
        "click",
        function () {
            const tipo =
                campoTipoLancamento
                    ? campoTipoLancamento.value
                    : "Entrada";

            const categoria =
                campoCategoriaLancamento
                    ? campoCategoriaLancamento
                        .value
                    : "";

            const descricao =
                campoDescricaoLancamento
                    ? campoDescricaoLancamento
                        .value
                        .trim()
                    : "";

            const valor =
                campoValorLancamento
                    ? Number(
                        campoValorLancamento
                            .value
                    )
                    : 0;

            const data =
                campoDataLancamento
                    ? campoDataLancamento.value
                    : "";

            const formaPagamento =
                campoFormaPagamentoLancamento
                    ? campoFormaPagamentoLancamento
                        .value
                    : "";

            let situacao =
                campoSituacaoLancamento
                    ? campoSituacaoLancamento
                        .value
                    : "Pendente";

            let valorPago =
                campoValorPagoLancamento
                    ? Number(
                        campoValorPagoLancamento
                            .value || 0
                    )
                    : 0;

            const origem =
                campoOrigemLancamento
                    ? campoOrigemLancamento
                        .value
                    : "Manual";

            const observacoes =
                campoObservacoesLancamento
                    ? campoObservacoesLancamento
                        .value
                        .trim()
                    : "";

            if (!categoria) {
                alert(
                    "Selecione uma categoria."
                );
                return;
            }

            if (!descricao) {
                alert(
                    "Informe a descrição."
                );
                return;
            }

            if (
                Number.isNaN(valor) ||
                valor <= 0
            ) {
                alert(
                    "Informe um valor válido."
                );
                return;
            }

            if (!data) {
                alert(
                    "Informe a data."
                );
                return;
            }

            if (
                Number.isNaN(valorPago) ||
                valorPago < 0
            ) {
                alert(
                    "Informe um valor pago válido."
                );
                return;
            }

            if (valorPago > valor) {
                alert(
                    "O valor pago não pode ser maior que o valor do lançamento."
                );
                return;
            }

            if (situacao === "Pago") {
                valorPago = valor;
            }

            if (situacao === "Pendente") {
                valorPago = 0;
            }

            if (
                valorPago > 0 &&
                valorPago < valor
            ) {
                situacao = "Parcial";
            }

            if (valorPago >= valor) {
                situacao = "Pago";
            }

            if (valorPago === 0) {
                situacao = "Pendente";
            }

            
            const novoLancamento = {
                id: Date.now(),
                tipo: tipo,
                categoria: categoria,
                descricao: descricao,
                valor: valor,
                data: data,
                formaPagamento:
                    formaPagamento,
                situacao: situacao,
                valorPago: valorPago,
               
                origem: origem,
                observacoes:
                    observacoes,
                automatico: false
            };

            lancamentosFinanceiros.push(
                novoLancamento
            );

            salvarLancamentosFinanceiros();
            mostrarLancamentosFinanceiros();
            limparFormularioFinanceiro();

            alert(
                "Lançamento cadastrado com sucesso!"
            );
        }
    );
}

if (
    botaoLimparFormularioLancamento
) {
    botaoLimparFormularioLancamento
        .addEventListener(
            "click",
            limparFormularioFinanceiro
        );
}

if (campoSituacaoLancamento) {
    campoSituacaoLancamento
        .addEventListener(
            "change",
            ajustarValorPagoFinanceiro
        );
}

if (campoValorLancamento) {
    campoValorLancamento
        .addEventListener(
            "input",
            function () {
                if (
                    campoSituacaoLancamento &&
                    campoSituacaoLancamento
                        .value === "Pago"
                ) {
                    ajustarValorPagoFinanceiro();
                }
            }
        );
}

// =========================
// EXCLUSÃO
// =========================

window.excluirLancamentoFinanceiro =
    function (id) {
        const lancamento =
            lancamentosFinanceiros.find(
                function (item) {
                    return item.id === id;
                }
            );

        
        if (!lancamento) {
            return;
        }

        if (
            centavosFaturaFinanceiro(
                lancamento.valorPago
            ) > 0
        ) {

            alert(
                "Este lançamento possui pagamentos registrados.\n\n" +
                "Regularize ou estorne o pagamento antes de excluir."
            );

            return;

        }


        const confirmar = confirm(
            `Deseja excluir o lançamento "${lancamento.descricao}"?`
        );

        if (!confirmar) {
            return;
        }

        lancamentosFinanceiros =
            lancamentosFinanceiros.filter(
                function (item) {
                    return item.id !== id;
                }
            );

        salvarLancamentosFinanceiros();
        mostrarLancamentosFinanceiros();
    };
// =========================
// ATUALIZAR APÓS RECEBIMENTO DE VENDA
// =========================

window.recarregarFinanceiro =
    function () {

        try {

            lancamentosFinanceiros =
                JSON.parse(
                    localStorage.getItem(
                        "organiza3d_financeiro"
                    )
                ) || [];

        } catch (erro) {

            console.error(
                "Não foi possível atualizar o Financeiro.",
                erro
            );

            lancamentosFinanceiros = [];

        }

        normalizarLancamentosFinanceiros();
        mostrarLancamentosFinanceiros();

    };
    
// =========================
// FORMULÁRIO INICIAL
// =========================

function prepararFormularioFinanceiro() {
    if (
        campoDataLancamento &&
        !campoDataLancamento.value
    ) {
        campoDataLancamento.value =
            obterDataHojeFinanceiro();
    }

}

// =========================
// ABERTURA DO MÓDULO
// =========================

if (menuFinanceiro) {
    menuFinanceiro.addEventListener(
        "click",
        function () {
           
            atualizarResumoFinanceiro();
        }
    );
}

// =========================================
// CONTROLE DE FATURAS DO CARTÃO DE CRÉDITO
// =========================================

function elementosFaturaFinanceiro() {

    return {
        cartao: document.getElementById(
            "financeiro-fatura-cartao"
        ),

        mes: document.getElementById(
            "financeiro-fatura-mes"
        ),

        dataPagamento: document.getElementById(
            "financeiro-fatura-data-pagamento"
        ),

        total: document.getElementById(
            "financeiro-fatura-total"
        ),

        pago: document.getElementById(
            "financeiro-fatura-pago"
        ),

        pendente: document.getElementById(
            "financeiro-fatura-pendente"
        ),

        lista: document.getElementById(
            "financeiro-lista-fatura"
        ),

        botaoBaixar: document.getElementById(
            "financeiro-baixar-fatura"
        )
    };

}

function despesasCartaoFinanceiro() {

    return lancamentosFinanceiros.filter(
        lancamento =>
            lancamento.tipo === "Despesa" &&
            lancamento.formaPagamento === "Cartão de crédito"
    );

}

function nomeCartaoFinanceiro(lancamento) {

    return String(
        lancamento.cartao || "Cartão não informado"
    ).trim() || "Cartão não informado";

}

function parcelasFaturaFinanceiro() {

    const campos = elementosFaturaFinanceiro();

    if (!campos.cartao?.value || !campos.mes?.value) {
        return [];
    }

    return despesasCartaoFinanceiro().filter(
        lancamento =>

            nomeCartaoFinanceiro(lancamento) ===
                campos.cartao.value &&

            String(
                lancamento.dataVencimento || ""
            ).slice(0, 7) === campos.mes.value
    );

}

function centavosFaturaFinanceiro(valor) {

    return Math.round(Number(valor || 0) * 100);

}

function saldoParcelaFatura(lancamento) {

    return Math.max(
        0,
        centavosFaturaFinanceiro(lancamento.valor) -
        centavosFaturaFinanceiro(lancamento.valorPago)
    );

}

function atualizarCartoesFaturaFinanceiro() {

    const campos = elementosFaturaFinanceiro();

    if (!campos.cartao || !campos.mes) {
        return;
    }

    const cartaoSelecionado = campos.cartao.value;

    const cartoes = [
        ...new Set(
            despesasCartaoFinanceiro().map(
                nomeCartaoFinanceiro
            )
        )
    ].sort();

    campos.cartao.replaceChildren(
        new Option("Selecione o cartão", "")
    );

    cartoes.forEach(cartao => {

        campos.cartao.add(
            new Option(cartao, cartao)
        );

    });

    if (cartoes.includes(cartaoSelecionado)) {

        campos.cartao.value = cartaoSelecionado;

    } else if (cartoes.length === 1) {

        campos.cartao.value = cartoes[0];

    }

    if (!campos.mes.value) {

        campos.mes.value =
            obterDataHojeFinanceiro().slice(0, 7);

    }

    if (
        campos.dataPagamento &&
        !campos.dataPagamento.value
    ) {

        campos.dataPagamento.value =
            obterDataHojeFinanceiro();

    }

}

// =========================================
// EXIBIR FATURA DO CARTÃO DE CRÉDITO
// =========================================

function mostrarFaturaFinanceiro() {

    const campos = elementosFaturaFinanceiro();

    if (!campos.lista || !campos.cartao || !campos.mes) {
        return;
    }

    const parcelas = parcelasFaturaFinanceiro();

    const total = parcelas.reduce(
        (soma, parcela) =>
            soma + centavosFaturaFinanceiro(parcela.valor),
        0
    );

    const pendente = parcelas.reduce(
        (soma, parcela) =>
            soma + saldoParcelaFatura(parcela),
        0
    );

    const pago = total - pendente;

    campos.total.textContent =
        formatarDinheiro(total / 100);

    campos.pago.textContent =
        formatarDinheiro(pago / 100);

    campos.pendente.textContent =
        formatarDinheiro(pendente / 100);

    
    campos.botaoBaixar.disabled = pendente <= 0;

    const botaoEstornarFatura =
        document.getElementById(
            "financeiro-estornar-fatura"
        );

    if (botaoEstornarFatura) {

        botaoEstornarFatura.disabled =
            !ultimoGrupoPagamentoFaturaFinanceiro();

    }


    if (!campos.cartao.value || !campos.mes.value) {

        campos.lista.innerHTML =
            "<p>Selecione o cartão e o mês da fatura.</p>";

        return;

    }

    if (parcelas.length === 0) {

        campos.lista.innerHTML =
            "<p>Nenhuma parcela encontrada neste mês.</p>";

        return;

    }

    campos.lista.innerHTML = "";

    parcelas.sort((a, b) =>
        String(a.dataVencimento || "").localeCompare(
            String(b.dataVencimento || "")
        )
    );

    parcelas.forEach(parcela => {

        const saldo = saldoParcelaFatura(parcela);

        const valorPago =
            centavosFaturaFinanceiro(parcela.valor) - saldo;

        const situacao =
            saldo === 0
                ? "Pago"
                : valorPago > 0
                    ? "Parcial"
                    : "Pendente";

        const item = document.createElement("div");

        item.className = "formulario";

        item.innerHTML = `

            <strong>
                ${escaparTexto(parcela.descricao || "Despesa")}
            </strong>

            <p>
                Parcela:
                ${Number(parcela.parcelaNumero || 1)}
                /
                ${Number(parcela.parcelaTotal || 1)}
            </p>

            <p>
                Vencimento:
                ${formatarDataFinanceiro(parcela.dataVencimento)}
            </p>

            <p>
                Valor da parcela:
                ${formatarDinheiro(Number(parcela.valor || 0))}
            </p>

            <p>
                Valor pago:
                ${formatarDinheiro(valorPago / 100)}
            </p>

            <p>
                Valor pendente:
                ${formatarDinheiro(saldo / 100)}
            </p>

            <p>
                Situação:
                <strong>${situacao}</strong>
            </p>

        `;

        
        if (saldo > 0) {

            const botaoPagar =
                document.createElement("button");

            botaoPagar.type = "button";

            botaoPagar.className =
                "botao-principal";

            botaoPagar.textContent =
                "Dar baixa nesta parcela";

            botaoPagar.addEventListener(
                "click",
                () => baixarParcelaFaturaFinanceiro(parcela)
            );

            item.appendChild(botaoPagar);

        }

        if (parcela.dataPagamento) {

            const infoPagamento =
                document.createElement("p");

            infoPagamento.textContent =
                "Último pagamento: " +
                formatarDataFinanceiro(
                    parcela.dataPagamento
                );

            item.appendChild(infoPagamento);

        }

        
        if (ultimoPagamentoFaturaFinanceiro(parcela)) {

            const botaoEstornar =
                document.createElement("button");

            botaoEstornar.type = "button";

            botaoEstornar.className =
                "botao-excluir";

            botaoEstornar.textContent =
                "Estornar último pagamento";

            botaoEstornar.addEventListener(
                "click",
                () => estornarParcelaFaturaFinanceiro(parcela)
            );

            item.appendChild(botaoEstornar);

        }

        campos.lista.appendChild(item);



    });

}

// =========================================
// ATIVAR CONSULTA DE FATURAS
// =========================================

function iniciarFaturasFinanceiro() {

    const campos = elementosFaturaFinanceiro();

    if (!campos.cartao || !campos.mes) {
        return;
    }

    atualizarCartoesFaturaFinanceiro();

    mostrarFaturaFinanceiro();

    document.getElementById(
        "financeiro-consultar-fatura"
    )?.addEventListener("click", () => {

        atualizarCartoesFaturaFinanceiro();

        mostrarFaturaFinanceiro();

    });

    campos.cartao.addEventListener(
        "change",
        mostrarFaturaFinanceiro
    );

   
    campos.mes.addEventListener(
        "change",
        mostrarFaturaFinanceiro
    );

    
    campos.botaoBaixar?.addEventListener(
        "click",
        baixarFaturaCompletaFinanceiro
    );

    document.getElementById(
        "financeiro-estornar-fatura"
    )?.addEventListener(
        "click",
        estornarFaturaCompletaFinanceiro
    );



    document.querySelector(
        '[data-pagina="financeiro"]'
    )?.addEventListener("click", () => {

        atualizarCartoesFaturaFinanceiro();

        mostrarFaturaFinanceiro();

    });

}

// =========================================
// BAIXA INDIVIDUAL DE PARCELA
// =========================================

function baixarParcelaFaturaFinanceiro(parcela) {

    if (!parcelasFaturaFinanceiro().includes(parcela)) {
        alert("Consulte novamente a fatura.");
        return;
    }

    const campos = elementosFaturaFinanceiro();

    const dataPagamento =
        campos.dataPagamento?.value;

    if (
        !dataPagamento ||
        dataPagamento > obterDataHojeFinanceiro()
    ) {
        alert("Informe uma data de pagamento válida.");
        return;
    }

    const saldo = saldoParcelaFatura(parcela);

    if (saldo <= 0) {
        alert("Esta parcela já está quitada.");
        return;
    }

    const resposta = prompt(
        "Informe o valor que deseja pagar.\n" +
        "Saldo pendente: " +
        formatarDinheiro(saldo / 100),
        (saldo / 100).toFixed(2).replace(".", ",")
    );

    if (resposta === null) {
        return;
    }

    const textoValor =
        resposta.trim().replace(",", ".");

    if (!/^\d+(\.\d{1,2})?$/.test(textoValor)) {
        alert("Informe um valor válido.");
        return;
    }

    const valorCentavos =
        centavosFaturaFinanceiro(Number(textoValor));

    if (
        !Number.isSafeInteger(valorCentavos) ||
        valorCentavos <= 0 ||
        valorCentavos > saldo
    ) {
        alert("O valor deve ser maior que zero e não pode ultrapassar o saldo pendente.");
        return;
    }

    const confirmar = confirm(
        "Confirmar pagamento?\n\n" +
        parcela.descricao + "\n" +
        "Valor: " +
        formatarDinheiro(valorCentavos / 100) + "\n" +
        "Data: " +
        formatarDataFinanceiro(dataPagamento)
    );

    if (!confirmar) {
        return;
    }

    const estadoAnterior = JSON.stringify(parcela);

    const valorPagoAnterior =
        centavosFaturaFinanceiro(parcela.valorPago);

    const novoValorPago =
        valorPagoAnterior + valorCentavos;

    const historico =
        Array.isArray(parcela.historicoPagamentos)
            ? parcela.historicoPagamentos
            : [];

    parcela.historicoPagamentos = [
        ...historico,
        {
            id: Date.now(),
            data: dataPagamento,
            valor: valorCentavos / 100,
            tipo: "Individual"
        }
    ];

    parcela.valorPago =
        novoValorPago / 100;

    parcela.dataPagamento =
        dataPagamento;

    parcela.situacao =
        saldoParcelaFatura(parcela) === 0
            ? "Pago"
            : "Parcial";

    try {

        salvarLancamentosFinanceiros();

    } catch (erro) {

        const anterior = JSON.parse(estadoAnterior);

        Object.keys(parcela).forEach(
            chave => delete parcela[chave]
        );

        Object.assign(parcela, anterior);

        alert("Não foi possível salvar o pagamento.");
        return;

    }

    mostrarLancamentosFinanceiros();

    mostrarFaturaFinanceiro();

    alert("Pagamento registrado com sucesso!");

}

// =========================================
// BAIXA COMPLETA DA FATURA DO CARTÃO
// =========================================

function baixarFaturaCompletaFinanceiro() {

    const campos = elementosFaturaFinanceiro();

    if (!campos.cartao?.value || !campos.mes?.value) {

        alert("Selecione o cartão e o mês da fatura.");
        return;

    }

    const dataPagamento =
        campos.dataPagamento?.value;

    if (
        !dataPagamento ||
        dataPagamento > obterDataHojeFinanceiro()
    ) {

        alert("Informe uma data de pagamento válida.");
        return;

    }

    const parcelasPendentes =
        parcelasFaturaFinanceiro().filter(
            parcela => saldoParcelaFatura(parcela) > 0
        );

    if (parcelasPendentes.length === 0) {

        alert("Não existem parcelas pendentes nesta fatura.");
        return;

    }

    const totalPendente =
        parcelasPendentes.reduce(
            (soma, parcela) =>
                soma + saldoParcelaFatura(parcela),
            0
        );

    const confirmar = confirm(

        "CONFIRMAR PAGAMENTO DA FATURA?\n\n" +

        "Cartão: " +
        campos.cartao.value + "\n" +

        "Mês: " +
        campos.mes.value + "\n" +

        "Quantidade de parcelas: " +
        parcelasPendentes.length + "\n" +

        "Valor total a pagar: " +
        formatarDinheiro(totalPendente / 100) + "\n" +

        "Data do pagamento: " +
        formatarDataFinanceiro(dataPagamento) + "\n\n" +

        "Todas as parcelas pendentes deste mês serão quitadas."

    );

    if (!confirmar) {
        return;
    }

    const backup =
        JSON.stringify(lancamentosFinanceiros);

    const idPagamentoFatura =
        "fatura-" + Date.now();

    parcelasPendentes.forEach(parcela => {

        const saldo =
            saldoParcelaFatura(parcela);

        const historico =
            Array.isArray(parcela.historicoPagamentos)
                ? parcela.historicoPagamentos
                : [];

        parcela.historicoPagamentos = [

            ...historico,

            {
                id: idPagamentoFatura,
                data: dataPagamento,
                valor: saldo / 100,
                tipo: "Fatura"
            }

        ];

        parcela.valorPago =
            centavosFaturaFinanceiro(parcela.valor) / 100;

        parcela.situacao = "Pago";

        parcela.dataPagamento =
            dataPagamento;

    });

    try {

        salvarLancamentosFinanceiros();

    } catch (erro) {

        lancamentosFinanceiros =
            JSON.parse(backup);

        mostrarLancamentosFinanceiros();

        mostrarFaturaFinanceiro();

        alert("Não foi possível salvar o pagamento da fatura.");

        return;

    }

    mostrarLancamentosFinanceiros();

    mostrarFaturaFinanceiro();

    alert(

        "Fatura paga com sucesso!\n\n" +

        "Parcelas quitadas: " +
        parcelasPendentes.length + "\n" +

        "Valor pago: " +
        formatarDinheiro(totalPendente / 100)

    );

}

// =========================================
// ESTORNO DE PAGAMENTOS
// =========================================

function historicoFaturaFinanceiro(parcela) {

    return Array.isArray(parcela.historicoPagamentos)
        ? parcela.historicoPagamentos
        : [];

}

function ultimoPagamentoFaturaFinanceiro(parcela) {

    const historico =
        historicoFaturaFinanceiro(parcela);

    return historico[historico.length - 1] || null;

}

function aplicarEstornoFinanceiro(parcela) {

    const historico =
        historicoFaturaFinanceiro(parcela);

    const pagamento =
        ultimoPagamentoFaturaFinanceiro(parcela);

    if (!pagamento) {
        throw new Error("Pagamento não encontrado.");
    }

    const valorEstorno =
        centavosFaturaFinanceiro(pagamento.valor);

    const valorPago =
        centavosFaturaFinanceiro(parcela.valorPago);

    if (
        valorEstorno <= 0 ||
        valorEstorno > valorPago
    ) {
        throw new Error("Valor de estorno inválido.");
    }

    parcela.valorPago =
        (valorPago - valorEstorno) / 100;

    parcela.historicoPagamentos =
        historico.slice(0, -1);

    parcela.situacao =
        parcela.valorPago === 0
            ? "Pendente"
            : saldoParcelaFatura(parcela) === 0
                ? "Pago"
                : "Parcial";

    parcela.dataPagamento =
        ultimoPagamentoFaturaFinanceiro(parcela)?.data || "";

    return valorEstorno;

}

function executarEstornoFinanceiro(parcelas) {

    const backup =
        JSON.stringify(lancamentosFinanceiros);

    let totalEstornado = 0;

    try {

        parcelas.forEach(parcela => {

            totalEstornado +=
                aplicarEstornoFinanceiro(parcela);

        });

        salvarLancamentosFinanceiros();

    } catch (erro) {

        lancamentosFinanceiros =
            JSON.parse(backup);

        mostrarLancamentosFinanceiros();
        mostrarFaturaFinanceiro();

        alert(
            "Não foi possível realizar o estorno."
        );

        return;

    }

    mostrarLancamentosFinanceiros();
    mostrarFaturaFinanceiro();

    alert(
        "Estorno realizado com sucesso!\n\n" +
        "Valor estornado: " +
        formatarDinheiro(totalEstornado / 100)
    );

}

function estornarParcelaFaturaFinanceiro(parcela) {

    if (!parcelasFaturaFinanceiro().includes(parcela)) {
        alert("Consulte novamente a fatura.");
        return;
    }

    const pagamento =
        ultimoPagamentoFaturaFinanceiro(parcela);

    if (!pagamento) {

        alert("Não existe pagamento registrado para estornar.");
        return;

    }

    const confirmar = confirm(

        "ESTORNAR ÚLTIMO PAGAMENTO?\n\n" +

        parcela.descricao + "\n" +

        "Valor: " +
        formatarDinheiro(pagamento.valor) + "\n" +

        "Data: " +
        formatarDataFinanceiro(pagamento.data) + "\n\n" +

        "O valor voltará a ficar pendente."

    );

    if (!confirmar) {
        return;
    }

    executarEstornoFinanceiro([parcela]);

}

// =========================================
// ESTORNO DA FATURA COMPLETA
// =========================================

function ultimoGrupoPagamentoFaturaFinanceiro() {

    const pagamentos =
        parcelasFaturaFinanceiro().flatMap(
            parcela =>
                historicoFaturaFinanceiro(parcela)
        ).filter(
            pagamento =>
                pagamento.tipo === "Fatura" &&
                String(pagamento.id).startsWith("fatura-")
        );

    pagamentos.sort(
        (a, b) =>
            Number(String(b.id).replace("fatura-", "")) -
            Number(String(a.id).replace("fatura-", ""))
    );

    return pagamentos[0]?.id || null;

}

function estornarFaturaCompletaFinanceiro() {

    const grupo =
        ultimoGrupoPagamentoFaturaFinanceiro();

    if (!grupo) {

        alert("Não existe pagamento coletivo para estornar.");
        return;

    }

    const parcelas =
        parcelasFaturaFinanceiro().filter(
            parcela =>
                historicoFaturaFinanceiro(parcela).some(
                    pagamento => pagamento.id === grupo
                )
        );

    const existePagamentoPosterior =
        parcelas.some(
            parcela =>
                ultimoPagamentoFaturaFinanceiro(parcela)?.id !== grupo
        );

    if (existePagamentoPosterior) {

        alert(
            "Existem pagamentos posteriores. " +
            "Estorne primeiro os pagamentos mais recentes."
        );

        return;

    }

    const totalEstorno =
        parcelas.reduce(
            (soma, parcela) =>
                soma + centavosFaturaFinanceiro(
                    ultimoPagamentoFaturaFinanceiro(parcela).valor
                ),
            0
        );

    const confirmar = confirm(

        "ESTORNAR PAGAMENTO DA FATURA?\n\n" +

        "Parcelas: " +
        parcelas.length + "\n" +

        "Valor do estorno: " +
        formatarDinheiro(totalEstorno / 100) + "\n\n" +

        "Os valores voltarão a ficar pendentes."

    );

    if (!confirmar) {
        return;
    }

    executarEstornoFinanceiro(parcelas);

}

// =========================================
// PROTEÇÃO DOS PAGAMENTOS REGISTRADOS
// =========================================

function protegerPagamentosCompraFinanceiro(
    origem,
    origemId,
    idsAnteriores
) {

    const vinculados =
        lancamentosFinanceiros.filter(lancamento =>

            (
                lancamento.origem === origem &&
                String(lancamento.origemId) ===
                    String(origemId)
            ) ||

            idsAnteriores.some(
                id =>
                    String(id) ===
                    String(lancamento.id)
            )

        );

    const possuiPagamentos =
        vinculados.some(lancamento =>

            centavosFaturaFinanceiro(
                lancamento.valorPago
            ) > 0 ||

            (
                Array.isArray(
                    lancamento.historicoPagamentos
                ) &&
                lancamento.historicoPagamentos.length > 0
            )

        );

    if (!possuiPagamentos) {
        return null;
    }

    alert(
        "Esta compra possui pagamentos registrados.\n\n" +
        "Os lançamentos financeiros existentes serão preservados.\n\n" +
        "Caso tenha alterado valores, parcelas, cartão ou vencimentos, " +
        "confira os dados no Financeiro."
    );

    return vinculados.map(
        lancamento => lancamento.id
    );

}

// =========================================
// FILTROS DOS LANÇAMENTOS FINANCEIROS
// =========================================

function filtrarLancamentosFinanceiros() {

    const tipo =
        filtroTipoFinanceiro?.value || "";

    const situacao =
        filtroSituacaoFinanceiro?.value || "";

    const dataInicial =
        filtroDataInicialFinanceiro?.value || "";

    const dataFinal =
        filtroDataFinalFinanceiro?.value || "";

    return lancamentosFinanceiros.filter(lancamento => {

        const data = lancamento.data || "";

        if (
            tipo &&
            tipo.toLowerCase() !== "todos" &&
            tipo.toLowerCase() !== "todas" &&
            lancamento.tipo !== tipo
        ) {
            return false;
        }

        if (
            situacao &&
            situacao.toLowerCase() !== "todos" &&
            situacao.toLowerCase() !== "todas" &&
            lancamento.situacao !== situacao
        ) {
            return false;
        }

        if (dataInicial && data < dataInicial) {
            return false;
        }

        if (dataFinal && data > dataFinal) {
            return false;
        }

        return true;

    });

}

function aplicarFiltrosFinanceiro() {

    const dataInicial =
        filtroDataInicialFinanceiro?.value || "";

    const dataFinal =
        filtroDataFinalFinanceiro?.value || "";

    if (
        dataInicial &&
        dataFinal &&
        dataInicial > dataFinal
    ) {

        alert(
            "A data inicial não pode ser maior que a data final."
        );

        return;

    }

    mostrarLancamentosFinanceiros();

}

function limparFiltrosFinanceiro() {

    if (filtroTipoFinanceiro) {
        filtroTipoFinanceiro.selectedIndex = 0;
    }

    if (filtroSituacaoFinanceiro) {
        filtroSituacaoFinanceiro.selectedIndex = 0;
    }

    if (filtroDataInicialFinanceiro) {
        filtroDataInicialFinanceiro.value = "";
    }

    if (filtroDataFinalFinanceiro) {
        filtroDataFinalFinanceiro.value = "";
    }

    mostrarLancamentosFinanceiros();

}

function iniciarFiltrosFinanceiro() {

    botaoAplicarFiltrosFinanceiro?.addEventListener(
        "click",
        aplicarFiltrosFinanceiro
    );

    botaoLimparFiltrosFinanceiro?.addEventListener(
        "click",
        limparFiltrosFinanceiro
    );

}


// =========================
// INICIALIZAÇÃO
// ========================



normalizarLancamentosFinanceiros();
prepararFormularioFinanceiro();
mostrarLancamentosFinanceiros();
iniciarFaturasFinanceiro();
iniciarFiltrosFinanceiro();
