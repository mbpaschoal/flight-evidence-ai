import { useId } from "react";

export type Inputs = {
  volume: string;
  adoption: string;
  minutes: string;
  initial: string;
  monthly: string;
};

const assumptions = {
  months: 12,
  currency: "BRL",
  hourlyRateBrl: 90,
  positiveConversion: 0.5,
  negativeConversion: 1,
  manualMinutesPerCase: 24,
  manualReference: "Mean of four paired synthetic rehearsal scripts",
  hypothetical: true,
  assumesSourceAvailable: true,
} as const;

const scenarios = [
  { pt: "Conservador", en: "Conservative", adoption: "25", minutes: "-2" },
  { pt: "Base", en: "Base", adoption: "50", minutes: "4" },
  { pt: "Otimista", en: "Optimistic", adoption: "75", minutes: "8" },
] as const;

export function defaults(insurer: boolean): Inputs {
  const { adoption, minutes } = scenarios[1];
  return insurer
    ? { volume: "400", adoption, minutes, initial: "7200", monthly: "450" }
    : { volume: "40", adoption, minutes, initial: "3150", monthly: "225" };
}

const fields = [
  { key: "volume", pt: "Casos elegíveis por mês", en: "Eligible cases per month", min: 0, max: 10000 },
  { key: "adoption", pt: "Adesão ao novo fluxo (%)", en: "Adoption of the new workflow (%)", min: 0, max: 100 },
  { key: "minutes", pt: "Economia de tempo por caso (min)", en: "Time saved per case (min)", min: -120, max: 24 },
  { key: "initial", pt: "Custo de implantação (R$)", en: "Setup cost (BRL)", min: 0, max: 1000000 },
  { key: "monthly", pt: "Custo mensal (R$)", en: "Monthly running cost (BRL)", min: 0, max: 1000000 },
] as const;

type Field = (typeof fields)[number];

// Parse to hundredths so the arithmetic compares costs and benefits at the same scale.
function parse(raw: string, { key, min, max }: Field) {
  const pattern = key === "volume" ? /^\d{1,5}$/ : /^-?\d{1,7}(?:[,.]\d{1,2})?$/;
  if (!pattern.test(raw)) return null;
  const [whole, fraction = ""] = raw.split(/[,.]/);
  const magnitude = Number(whole) * 100;
  const hundredths = Number(fraction.padEnd(2, "0"));
  const scaled = magnitude + (raw.startsWith("-") ? -hundredths : hundredths);
  return scaled >= min * 100 && scaled <= max * 100 ? scaled : null;
}

function evaluate(inputs: Inputs) {
  const [volume, adoption, minutes, initial, monthly] = fields.map(field => parse(inputs[field.key], field));
  if (volume === null || adoption === null || minutes === null || initial === null || monthly === null) return null;

  const eligible = (volume / 100) * assumptions.months;
  const assisted = eligible * adoption / 10000;
  const minuteNumerator = eligible * adoption * minutes;
  const hourDenominator = 1000000 * 60;
  const hours = minuteNumerator / hourDenominator;
  const capacityNumerator = minuteNumerator * assumptions.hourlyRateBrl;
  const capacity = capacityNumerator / hourDenominator;
  const conversion = capacityNumerator > 0 ? assumptions.positiveConversion : assumptions.negativeConversion;
  const benefitNumerator = capacityNumerator * (2 * conversion);
  const denominator = hourDenominator * 2;
  const benefit = benefitNumerator / denominator;
  const totalCents = initial + monthly * assumptions.months;
  const total = totalCents / 100;
  const net = (benefitNumerator - totalCents * (denominator / 100)) / denominator;
  const monthlyMargin = (benefitNumerator - monthly * assumptions.months * (denominator / 100)) / denominator / assumptions.months;
  return {
    eligible,
    assisted,
    hours,
    capacity,
    benefit,
    total,
    net,
    roi: total > 0 ? net / total : null,
    paybackMonths: monthlyMargin > 0 ? (initial / 100) / monthlyMargin : null,
    inputs: {
      volumePerMonth: volume / 100,
      adoptionPercent: adoption / 100,
      netMinutesPerCase: minutes / 100,
      initialBrl: initial / 100,
      monthlyBrl: monthly / 100,
    },
  };
}

export function calculate(inputs: Inputs, insurer = true) {
  const result = evaluate(inputs);
  if (!result) return null;
  return { ...result, assumptions, baseline: evaluate(defaults(insurer)) };
}

type CostProps = {
  en: boolean;
  insurer?: boolean;
  inputs: Inputs;
  change: (inputs: Inputs) => void;
};

export function Cost({ en, insurer = true, inputs, change }: CostProps) {
  const id = useId();
  const result = calculate(inputs, insurer);
  const baseline = evaluate(defaults(insurer));
  const locale = en ? "en-US" : "pt-BR";
  const number = new Intl.NumberFormat(locale, {maximumFractionDigits: 2});
  const percent = new Intl.NumberFormat(locale, {style: "percent", maximumFractionDigits: 2});
  const brl = new Intl.NumberFormat(locale, {style: "currency", currency: assumptions.currency, currencyDisplay: en ? "code" : "symbol"});
  const months = en ? "months" : "meses";
  const unavailable = en ? "Unavailable" : "Indisponível";

  const rows: { title: string; get: (value: NonNullable<ReturnType<typeof evaluate>>) => string; strong?: boolean }[] = [
    { title: en ? "Eligible cases per month" : "Casos elegíveis por mês", get: r => number.format(r.inputs.volumePerMonth) },
    { title: en ? "Adoption" : "Adesão", get: r => percent.format(r.inputs.adoptionPercent / 100) },
    { title: en ? "Time saved per case (min)" : "Economia de tempo por caso (min)", get: r => number.format(r.inputs.netMinutesPerCase) },
    { title: en ? "Setup cost" : "Custo de implantação", get: r => brl.format(r.inputs.initialBrl) },
    { title: en ? "Monthly running cost" : "Custo mensal", get: r => brl.format(r.inputs.monthlyBrl) },
    { title: en ? "Cases using the tool / eligible cases" : "Casos com a ferramenta / casos elegíveis", get: r => `${number.format(r.assisted)} / ${number.format(r.eligible)}` },
    { title: en ? "Hours saved (+) or added (−)" : "Horas poupadas (+) ou adicionais (−)", get: r => `${number.format(r.hours)} h` },
    { title: en ? "Value of the change in staff time" : "Valor da variação no tempo de trabalho", get: r => brl.format(r.capacity) },
    { title: en ? "Benefit (+) or extra cost (−)" : "Benefício (+) ou custo adicional (−)", get: r => brl.format(r.benefit) },
    { title: en ? "Total cost" : "Custo total", get: r => brl.format(r.total) },
    { title: en ? "Net balance" : "Saldo líquido", get: r => brl.format(r.net), strong: true },
    { title: en ? "Return on investment (ROI)" : "Retorno sobre investimento (ROI)", get: r => r.roi === null ? (en ? "Cannot calculate at zero cost" : "Sem cálculo com custo zero") : percent.format(r.roi) },
    { title: en ? "Time to recover setup cost" : "Prazo para recuperar a implantação", get: r => r.paybackMonths === null
      ? (en ? "Monthly benefit does not exceed running cost" : "Benefício mensal não supera o custo mensal")
      : `${number.format(r.paybackMonths)} ${months}` },
  ];

  return <section className="cost" aria-labelledby={`${id}-heading`}>
    <header className="cost-heading">
      <h2 id={`${id}-heading`}>{en ? "Costs and return" : "Custos e retorno"}</h2>
      <p>{en
        ? `The projection compares your assumptions with the starting values for the ${insurer ? "insurer" : "law firm"}. It covers 12 months and assumes the feed stays available.`
        : `A projeção compara suas premissas com os valores iniciais ${insurer ? "da seguradora" : "do escritório"}. Ela cobre 12 meses e assume que a fonte permanece disponível.`}</p>
    </header>

    <fieldset className="cost-assumptions">
      <legend>{en ? "Adjust the assumptions" : "Ajuste as premissas"}</legend>
      <p>{en ? "The presets change adoption and time saved. Negative minutes mean extra work. Changing assumptions clears any decision you recorded." : "Os cenários prontos mudam a adesão e a economia de tempo. Minutos negativos indicam trabalho adicional. Alterar as premissas apaga a decisão que você registrou."}</p>
      <div className="cost-presets" role="group" aria-label={en ? "Adoption and time presets" : "Cenários prontos de adesão e tempo"}>
        {scenarios.map(({pt, en: english, adoption, minutes}) => <button
          key={pt}
          type="button"
          aria-pressed={parse(inputs.adoption, fields[1]) === Number(adoption) * 100
            && parse(inputs.minutes, fields[2]) === Number(minutes) * 100}
          onClick={() => change({...inputs, adoption, minutes})}
        >{en ? english : pt}</button>)}
      </div>
      <div className="cost-fields">
        {fields.map(field => {
          const inputId = `${id}-${field.key}`;
          const error = parse(inputs[field.key], field) === null;
          const format = field.key === "volume" ? (en ? "Use a whole number." : "Use um número inteiro.") : (en ? "Use up to 2 decimal places." : "Use até 2 casas decimais.");
          return <div className="cost-field" key={field.key}>
            <label htmlFor={inputId}>{en ? field.en : field.pt}</label>
            <input
              id={inputId}
              name={field.key}
              type="text"
              inputMode={field.key === "volume" ? "numeric" : field.key === "minutes" ? undefined : "decimal"}
              maxLength={11}
              autoComplete="off"
              required
              aria-invalid={error || undefined}
              aria-describedby={`${inputId}-hint`}
              value={inputs[field.key]}
              onChange={event => change({...inputs, [field.key]: event.currentTarget.value.slice(0, 11)})}
            />
            <small id={`${inputId}-hint`} className={error ? "cost-error" : undefined}>
              {en ? "Enter a value from" : "Informe um valor de"} {field.min} {en ? "to" : "a"} {field.max}. {format}
              {error && (en ? " Leave out thousands separators." : " Digite sem separador de milhar.")}
            </small>
          </div>;
        })}
      </div>
    </fieldset>

    <div className="cost-status" role="status" aria-atomic="true">
      {result
        ? <>{en ? "Projected 12-month balance" : "Saldo projetado em 12 meses"} <strong>{brl.format(result.net)}</strong></>
        : <>{en ? "The current projection is unavailable. Fix the fields flagged above to recalculate it." : "A projeção atual está indisponível. Corrija os campos sinalizados acima para recalcular."}</>}
    </div>

    <table className="cost-comparison">
      <caption>{en ? "Comparison over 12 months" : "Comparação em 12 meses"}</caption>
      <thead><tr>
        <th scope="col">{en ? "Measure" : "Medida"}</th>
        <th scope="col">{en ? "Current scenario" : "Cenário atual"}</th>
        <th scope="col">{en ? "Starting scenario" : "Cenário inicial"}</th>
      </tr></thead>
      <tbody>{rows.map(({title, get, strong}) => <tr className={strong ? "cost-net" : undefined} key={title}>
        <th scope="row">{title}</th>
        <td>{result ? get(result) : unavailable}</td>
        <td>{baseline ? get(baseline) : unavailable}</td>
      </tr>)}</tbody>
    </table>

    <details className="cost-method">
      <summary>{en ? "How the projection works" : "Como a projeção funciona"}</summary>
      <p>{en
        ? "The manual benchmark is 24 minutes per case, the average from four paired practice scenarios with fictional data. The projection multiplies annual eligible cases by the adoption rate and minutes saved per case, then divides by 60 to calculate hours."
        : "A referência para a conferência manual é de 24 minutos por caso, média de quatro roteiros de comparação com dados fictícios. A projeção multiplica os casos elegíveis no ano pela taxa de adesão e pelos minutos poupados por caso. O resultado é dividido por 60 para converter em horas."}</p>
      <p>{en
        ? "The projection values staff time at BRL 90 per hour. It counts half the value of time saved and the full cost of any extra work. The balance deducts setup and 12 months of running costs."
        : "A projeção usa R$ 90 por hora de trabalho. Ela conta metade do valor do tempo poupado e todo o custo do trabalho adicional. O saldo desconta a implantação e 12 meses de custos mensais."}</p>
      <p>{en
        ? "Return on investment divides the balance by total cost. If the monthly benefit exceeds the monthly cost, that difference is used to estimate how long it takes to recover the setup cost. The projection uses the same values every month."
        : "O retorno sobre investimento divide o saldo pelo custo total. Quando o benefício mensal supera o custo mensal, essa diferença serve para estimar o prazo para recuperar a implantação. A projeção usa os mesmos valores em todos os meses."}</p>
    </details>
  </section>;
}
