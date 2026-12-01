/* Existing calculation logic shared by all three languages. Financial inputs are never sent to Analytics. */
(()=>{
const language=document.documentElement.lang.split("-")[0];
const locale={pt:"pt-PT",en:"en-GB",fr:"fr-FR"}[language]||"pt-PT";
const t=text=>window.HS_CALCULATOR_TEXT[text]?.[language]||text;


  const calculator =
    document.getElementById("investment-calculator");

  const warning =
    document.getElementById("calculator-warning");

  const currencyFormatter =
    new Intl.NumberFormat(locale, {

      style: "currency",

      currency: "EUR",

      minimumFractionDigits: 2,

      maximumFractionDigits: 2

    });

  const percentageFormatter =
    new Intl.NumberFormat(locale, {

      minimumFractionDigits: 2,

      maximumFractionDigits: 2

    });

  let currentSimulation = null;


  function money(value) {

    return Number.isFinite(value)
      ? currencyFormatter.format(value)
      : t("Não aplicável");

  }


  function percent(value) {

    return Number.isFinite(value)
      ? percentageFormatter.format(value) + "%"
      : t("Não aplicável");

  }


  function getNumber(id) {

    const value =
      Number(document.getElementById(id).value);

    return Number.isFinite(value)
      ? Math.max(0, value)
      : 0;

  }


  function showResult(id, value, numericValue = null) {

    const element = document.getElementById(id);

    element.textContent = value;

    element.classList.remove(
      "positive-value",
      "negative-value"
    );

    if (numericValue !== null &&
        Number.isFinite(numericValue)) {

      if (numericValue < 0) {

        element.classList.add("negative-value");

      } else {

        element.classList.add("positive-value");

      }

    }

  }


  function setChartBar(id, value, maximum) {

    const bar = document.getElementById(id);

    const width =
      Math.min(
        100,
        Math.abs(value) / Math.max(1, maximum) * 100
      );

    bar.style.width = width + "%";

    if (value < 0) {

      bar.style.backgroundColor = "#b42318";

    } else {

      bar.style.removeProperty("background-color");

    }

    document.getElementById(id + "-value")
      .textContent = money(value);

  }





  function calculateInvestment(track = false) {

    if (!calculator.checkValidity()) {

      currentSimulation = null;

      warning.hidden = false;

      warning.textContent =
        t("Verifique os valores introduzidos.");

      document.querySelectorAll(".result-item strong")
        .forEach(function(element) {

          element.textContent = "—";

          element.classList.remove(
            "positive-value",
            "negative-value"
          );

        });

      document.querySelectorAll(".breakdown-bar")
        .forEach(function(element) {

          element.style.width = "0";

        });

      document.querySelectorAll(".breakdown-label strong")
        .forEach(function(element) {

          element.textContent = "—";

        });

      return;

    }

    warning.hidden = true;

    const purchase =
      getNumber("purchase-price");

    const acquisition =
      getNumber("acquisition-costs");

    const renovation =
      getNumber("renovation-costs");

    const rent =
      getNumber("monthly-rent");

    const occupancy =
      Math.min(100, getNumber("occupancy")) / 100;

    const imi =
      getNumber("imi");

    const condominium =
      getNumber("condominium");

    const insurance =
      getNumber("insurance");

    const maintenance =
      getNumber("maintenance");

    const other =
      getNumber("other-costs");

    const loan =
      getNumber("loan-amount");

    const payment =
      getNumber("monthly-payment");


    // INVESTIMENTO INICIAL

    const totalInvestment =
      purchase + acquisition + renovation;

    const equity =
      totalInvestment - loan;


    // RENDIMENTOS

    const grossIncome =
      rent * 12;

    const effectiveIncome =
      grossIncome * occupancy;


    // ENCARGOS OPERACIONAIS

    const operatingCosts =
      imi +
      condominium +
      insurance +
      maintenance +
      other;


    // RENDIMENTO OPERACIONAL LÍQUIDO

    const netIncome =
      effectiveIncome - operatingCosts;


    // FINANCIAMENTO

    const annualDebtService =
      payment * 12;

    const annualCashflow =
      netIncome - annualDebtService;

    const monthlyCashflow =
      annualCashflow / 12;


    // RENTABILIDADE BRUTA

    const grossYield =
      purchase > 0
        ? grossIncome / purchase * 100
        : NaN;


    // RENTABILIDADE LÍQUIDA OPERACIONAL

    const netYield =
      totalInvestment > 0
        ? netIncome / totalInvestment * 100
        : NaN;


    // RETORNO SOBRE CAPITAIS PRÓPRIOS

    const cashOnCash =
      equity > 0
        ? annualCashflow / equity * 100
        : NaN;


    // RENDA MENSAL DE EQUILÍBRIO

    const breakEvenRent =
      occupancy > 0
        ? (operatingCosts + annualDebtService) /
          (12 * occupancy)
        : NaN;


    // VALIDAÇÃO DO FINANCIAMENTO

    const financeWarnings = [];

    if (loan > totalInvestment) {

      financeWarnings.push(

        t("O financiamento excede o investimento total.")

      );

    }

    if (loan > 0 && payment === 0) {

      financeWarnings.push(

        t("Foi indicado financiamento sem prestação bancária.")

      );

    }

    if (loan === 0 && payment > 0) {

      financeWarnings.push(

        t("Foi indicada prestação bancária sem capital financiado.")

      );

    }

    const financeValid =
      financeWarnings.length === 0;

    if (!financeValid) {

      warning.hidden = false;

      warning.textContent =
        financeWarnings.join(" ");

    }


    // APRESENTAÇÃO DOS RESULTADOS

    showResult(
      "total-investment",
      money(totalInvestment)
    );

    showResult(
      "equity-investment",
      financeValid ? money(equity) : t("Verificar dados")
    );

    showResult(
      "gross-income",
      money(grossIncome)
    );

    showResult(
      "effective-income",
      money(effectiveIncome)
    );

    showResult(
      "operating-costs",
      money(operatingCosts)
    );

    showResult(
      "net-income",
      money(netIncome),
      netIncome
    );

    showResult(
      "gross-yield",
      percent(grossYield),
      grossYield
    );

    showResult(
      "net-yield",
      percent(netYield),
      netYield
    );

    showResult(
      "monthly-cashflow",
      financeValid
        ? money(monthlyCashflow)
        : t("Verificar dados"),
      financeValid ? monthlyCashflow : null
    );

    showResult(
      "annual-cashflow",
      financeValid
        ? money(annualCashflow)
        : t("Verificar dados"),
      financeValid ? annualCashflow : null
    );

    showResult(
      "cash-on-cash",
      financeValid
        ? percent(cashOnCash)
        : t("Verificar dados"),
      financeValid ? cashOnCash : null
    );

    showResult(
      "break-even-rent",
      financeValid
        ? money(breakEvenRent)
        : t("Verificar dados")
    );


    // GRÁFICO

    const chartMaximum =
      Math.max(
        1,
        grossIncome,
        effectiveIncome,
        operatingCosts,
        Math.abs(netIncome),
        financeValid ? Math.abs(annualCashflow) : 0
      );

    setChartBar(
      "chart-gross",
      grossIncome,
      chartMaximum
    );

    setChartBar(
      "chart-effective",
      effectiveIncome,
      chartMaximum
    );

    setChartBar(
      "chart-costs",
      operatingCosts,
      chartMaximum
    );

    setChartBar(
      "chart-net",
      netIncome,
      chartMaximum
    );

    if (financeValid) {

      setChartBar(
        "chart-cash",
        annualCashflow,
        chartMaximum
      );

    } else {

      document.getElementById("chart-cash")
        .style.width = "0";

      document.getElementById("chart-cash-value")
        .textContent = t("Verificar dados");

    }


    // RESULTADOS PARA PARTILHA

    currentSimulation = financeValid
      ? {

          purchase,
          acquisition,
          renovation,
          rent,
          occupancy,
          totalInvestment,
          equity,
          grossIncome,
          effectiveIncome,
          operatingCosts,
          netIncome,
          grossYield,
          netYield,
          loan,
          payment,
          monthlyCashflow,
          annualCashflow,
          cashOnCash,
          breakEvenRent

        }
      : null;


    // ANALYTICS SEM ENVIO DE VALORES FINANCEIROS

    if (track && financeValid) {

      trackEvent("investment_calculation", {

        simulator_type: "rental_yield"

      });

    }

  }


  function buildSimulationMessage() {

    if (!currentSimulation) {

      return null;

    }

    const s = currentSimulation;

    return [

      t("SIMULAÇÃO DE INVESTIMENTO IMOBILIÁRIO"),

      "",

      t("INVESTIMENTO INICIAL"),

      t("Preço de aquisição: ") + money(s.purchase),

      t("Custos de aquisição: ") + money(s.acquisition),

      t("Obras: ") + money(s.renovation),

      t("Investimento total: ") + money(s.totalInvestment),

      t("Capitais próprios: ") + money(s.equity),

      "",

      t("RENDIMENTOS E ENCARGOS"),

      t("Renda mensal: ") + money(s.rent),

      t("Taxa de ocupação: ") + percent(s.occupancy * 100),

      t("Renda anual potencial: ") + money(s.grossIncome),

      t("Renda anual efetiva: ") + money(s.effectiveIncome),

      t("Encargos anuais: ") + money(s.operatingCosts),

      t("Rendimento operacional anual: ") + money(s.netIncome),

      "",

      t("FINANCIAMENTO"),

      t("Capital financiado: ") + money(s.loan),

      t("Prestação mensal: ") + money(s.payment),

      "",

      t("RESULTADOS"),

      t("Rentabilidade bruta: ") + percent(s.grossYield),

      t("Rentabilidade líquida operacional: ") + percent(s.netYield),

      t("Cash flow mensal: ") + money(s.monthlyCashflow),

      t("Cash flow anual: ") + money(s.annualCashflow),

      t("Retorno sobre capitais próprios: ") + percent(s.cashOnCash),

      t("Renda de equilíbrio: ") + money(s.breakEvenRent),

      "",

      t("Simulação indicativa antes de IRS/IRC."),

      t("Não constitui garantia de rentabilidade."),

      "",

      t("Origem: Website Hugo Silva - iad Portugal")

    ].join("\n");

  }


  // CÁLCULO AUTOMÁTICO

  calculator.addEventListener("input", function() {

    calculateInvestment();

  });


  calculator.addEventListener("submit", function(event) {

    event.preventDefault();

    calculateInvestment(true);

  });


  calculator.addEventListener("reset", function() {

    setTimeout(function() {

      calculateInvestment();

    }, 0);

  });


  // PARTILHA POR WHATSAPP

  document.getElementById("share-simulation")
    .addEventListener("click", function() {

      calculateInvestment();

      const message = buildSimulationMessage();

      if (!message) {

        alert(t("Verifique os dados da simulação."));

        return;

      }

      trackEvent("investment_whatsapp", {

        simulator_type: "rental_yield"

      });

      const fullMessage =

        t("Olá Hugo. Pretendo analisar esta oportunidade de investimento.\n\n") +

        message;

      window.location.href =

        "https://wa.me/351926691685?text=" +

        encodeURIComponent(fullMessage);

    });


  // COPIAR RESULTADOS

  document.getElementById("copy-simulation")
    .addEventListener("click", async function() {

      calculateInvestment();

      const message = buildSimulationMessage();

      const status =
        document.getElementById("copy-status");

      if (!message) {

        status.textContent =
          t("Verifique os dados da simulação.");

        return;

      }

      try {

        await navigator.clipboard.writeText(message);

        status.textContent =
          t("Resultados copiados com sucesso.");

        trackEvent("investment_copy", {

          simulator_type: "rental_yield"

        });

      } catch (error) {

        status.textContent =
          t("Não foi possível copiar automaticamente.");

      }

    });


  // INICIALIZAR RESULTADOS

  calculateInvestment();


})();
