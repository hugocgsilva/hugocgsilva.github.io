/* Existing calculation logic shared by all three languages. Financial inputs are never sent to Analytics. */
(()=>{
const language=document.documentElement.lang.split("-")[0];
const locale={pt:"pt-PT",en:"en-GB",fr:"fr-FR"}[language]||"pt-PT";
const t=text=>window.HS_CALCULATOR_TEXT[text]?.[language]||text;
const propertyUrl=location.origin+location.pathname;


  const euro=new Intl.NumberFormat(locale,{
    style:"currency",
    currency:"EUR",
    maximumFractionDigits:2
  });

  const percent=new Intl.NumberFormat(locale,{
    style:"percent",
    minimumFractionDigits:2,
    maximumFractionDigits:2
  });

  const investmentForm=
    document.getElementById("investment-form");

  const calculatorError=
    document.getElementById("calculator-error");

  const simulationStatus=
    document.getElementById("simulation-status");

  const shareSimulation=
    document.getElementById("share-simulation");

  const copySimulation=
    document.getElementById("copy-simulation");

  const resultIds=[
    "result-rehab",
    "result-contingency",
    "result-total",
    "result-net-sale",
    "result-profit",
    "result-roi",
    "result-break-even",
    "result-cost-m2"
  ];

  let simulationText="";

  function readNumber(id){

    return document.getElementById(id).valueAsNumber;

  }

  function showResult(id,value){

    document.getElementById(id).textContent=value;

  }

  function clearSimulation(){

    resultIds.forEach(function(id){

      const element=document.getElementById(id);

      element.textContent="—";

      element.classList.remove(
        "result-positive",
        "result-negative"
      );

    });

    simulationText="";

    calculatorError.textContent="";

    simulationStatus.textContent="";

    shareSimulation.disabled=true;

    copySimulation.disabled=true;

  }

  investmentForm.addEventListener("input",clearSimulation);

  investmentForm.addEventListener("reset",clearSimulation);

  investmentForm.addEventListener("submit",function(event){

    event.preventDefault();

    clearSimulation();

    const purchase=readNumber("purchase-price");

    const acquisition=readNumber("acquisition-costs");

    const area=readNumber("rehab-area");

    const rehabUnit=readNumber("rehab-cost");

    const contingencyRate=readNumber("contingency");

    const other=readNumber("other-costs");

    const exitValue=readNumber("exit-value");

    const selling=readNumber("selling-costs");

    const values=[
      purchase,
      acquisition,
      area,
      rehabUnit,
      contingencyRate,
      other,
      exitValue,
      selling
    ];

    if(
      values.some(value=>!Number.isFinite(value)||value<0)
      ||purchase<=0
    ){

      calculatorError.textContent=
        t("Preencha todos os campos com valores válidos.");

      return;

    }

    const rehab=area*rehabUnit;

    const contingency=rehab*contingencyRate/100;

    const total=purchase+acquisition+rehab+contingency+other;

    const netSale=exitValue-selling;

    const profit=netSale-total;

    const roi=profit/total;

    const breakEven=total+selling;

    const costM2=area>0?total/area:null;

    if(
      [rehab,contingency,total,netSale,profit,roi,breakEven]
      .some(value=>!Number.isFinite(value))
    ){

      calculatorError.textContent=
        t("Os valores introduzidos excedem os limites do cálculo.");

      return;

    }

    showResult("result-rehab",euro.format(rehab));

    showResult("result-contingency",euro.format(contingency));

    showResult("result-total",euro.format(total));

    showResult("result-net-sale",euro.format(netSale));

    showResult("result-profit",euro.format(profit));

    showResult("result-roi",percent.format(roi));

    showResult("result-break-even",euro.format(breakEven));

    showResult(
      "result-cost-m2",
      costM2!==null?euro.format(costM2):t("Não aplicável")
    );

    ["result-profit","result-roi"].forEach(function(id){

      const element=document.getElementById(id);

      element.classList.add(
        profit>=0?"result-positive":"result-negative"
      );

    });

    simulationText=[

      t("Simulação de investimento - Conjunto Imobiliário Rio Ave"),

      "",

      t("Preço de aquisição: ")+euro.format(purchase),

      t("Encargos de aquisição: ")+euro.format(acquisition),

      t("Área a reabilitar: ")+area+" m²",

      t("Custo de obra por m²: ")+euro.format(rehabUnit),

      t("Custo estimado das obras: ")+euro.format(rehab),

      t("Imprevistos: ")+euro.format(contingency),

      t("Outros encargos: ")+euro.format(other),

      t("Investimento total: ")+euro.format(total),

      t("Valor de saída: ")+euro.format(exitValue),

      t("Encargos de venda: ")+euro.format(selling),

      t("Resultado estimado: ")+euro.format(profit),

      t("Retorno estimado: ")+percent.format(roi),

      t("Preço de equilíbrio: ")+euro.format(breakEven),

      "",

      t("Cenário indicativo, antes de impostos sobre o lucro."),

      propertyUrl

    ].join("\n");

    shareSimulation.disabled=false;

    copySimulation.disabled=false;

    trackEvent("property_rehab_simulation");

  });

  shareSimulation.addEventListener("click",function(){

    if(!simulationText)return;

    const message=

      t("Olá Hugo. Pretendo analisar o seguinte cenário de investimento:\n\n")+

      simulationText;

    trackEvent("property_simulation_whatsapp");

    window.open(
      "https://wa.me/351926691685?text="+encodeURIComponent(message),
      "_blank",
      "noopener,noreferrer"
    );

  });

  copySimulation.addEventListener("click",async function(){

    if(!simulationText)return;

    try{

      await navigator.clipboard.writeText(simulationText);

      simulationStatus.textContent=t("Simulação copiada.");

      trackEvent("property_simulation_copy");

    }catch(error){

      simulationStatus.textContent=
        t("Não foi possível copiar. Consulte os valores apresentados.");

    }

  });


})();
